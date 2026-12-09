import 'server-only'
import { getDb } from './db'
import type { Project, Testimonial, GalleryItem, Activity, BlogPost } from './services'

export type { Project, Testimonial, GalleryItem, Activity, BlogPost }

// ─── Column whitelists (never trust client payloads blindly) ────────────────

const PROJECT_COLS = [
  'name', 'type', 'description', 'category', 'developer', 'icon', 'link',
  'rating', 'rating_count', 'technologies', 'screenshots', 'color',
] as const

const TESTIMONIAL_COLS = ['text', 'name', 'username', 'avatar_url'] as const
const GALLERY_COLS = ['title', 'image_url', 'alt', 'link'] as const
const ACTIVITY_COLS = ['title', 'excerpt', 'image_url', 'link', 'published_at'] as const
const BLOG_COLS = [
  'slug', 'title', 'description', 'excerpt', 'date', 'updated_date',
  'author', 'author_role', 'category', 'tags', 'cover_image', 'cover_alt',
  'read_time', 'keywords', 'content',
] as const

type TableDef = { cols: readonly string[]; jsonCols?: readonly string[] }
const TABLES: Record<string, TableDef> = {
  projects: { cols: PROJECT_COLS, jsonCols: ['technologies', 'screenshots'] },
  testimonials: { cols: TESTIMONIAL_COLS },
  gallery_items: { cols: GALLERY_COLS },
  activities: { cols: ACTIVITY_COLS },
  blog_posts: { cols: BLOG_COLS, jsonCols: ['tags', 'keywords'] },
}

export const ADMIN_TABLES = Object.keys(TABLES)

function pick(table: string, body: Record<string, unknown>): Record<string, unknown> {
  const { cols, jsonCols = [] } = TABLES[table]
  const out: Record<string, unknown> = {}
  for (const col of cols) {
    if (!(col in body)) continue
    let v = body[col]
    if (jsonCols.includes(col)) {
      v = Array.isArray(v) ? JSON.stringify(v) : '[]'
    }
    out[col] = v
  }
  return out
}

function fromRow(table: string, row: Record<string, unknown>): Record<string, unknown> {
  const { jsonCols = [] } = TABLES[table]
  if (jsonCols.length === 0) return row
  const out = { ...row }
  for (const col of jsonCols) {
    const v = out[col]
    if (typeof v === 'string') {
      try { out[col] = JSON.parse(v) } catch { out[col] = [] }
    }
  }
  return out
}

// ─── Public reads (fall back gracefully when DB unconfigured) ───────────────

export async function getProjects(): Promise<Project[]> {
  const sql = getDb()
  if (!sql) return []
  try {
    const rows = (await sql`SELECT * FROM projects ORDER BY created_at DESC`) as unknown as Record<string, unknown>[]
    return rows.map((r) => fromRow('projects', r) as unknown as Project)
  } catch (error) {
    console.error('getProjects:', error)
    return []
  }
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const sql = getDb()
  if (!sql) return []
  try {
    return (await sql`SELECT * FROM testimonials ORDER BY created_at DESC`) as unknown as Testimonial[]
  } catch (error) {
    console.error('getTestimonials:', error)
    return []
  }
}

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const sql = getDb()
  if (!sql) return []
  try {
    return (await sql`SELECT * FROM gallery_items ORDER BY created_at DESC`) as unknown as GalleryItem[]
  } catch (error) {
    console.error('getGalleryItems:', error)
    return []
  }
}

export type PublicBlogPost = {
  slug: string
  title: string
  description: string
  excerpt: string
  date: string
  updatedDate?: string
  author: string
  authorRole: string
  category: string
  readTime: string
  tags: string[]
  keywords: string[]
  coverImage: string
  coverAlt: string
  content: string
}

function dateStr(v: unknown): string {
  if (!v) return ''
  if (v instanceof Date) return v.toISOString().slice(0, 10)
  return String(v).slice(0, 10)
}

function normalizeDbPost(p: BlogPost): PublicBlogPost {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description || p.excerpt || '',
    excerpt: p.excerpt || p.description || '',
    date: dateStr(p.date),
    updatedDate: p.updated_date ? dateStr(p.updated_date) : undefined,
    author: p.author || 'Sorci Digit',
    authorRole: p.author_role || 'Agence Digitale',
    category: p.category || '',
    readTime: p.read_time || '5 min',
    tags: Array.isArray(p.tags) ? p.tags : [],
    keywords: Array.isArray(p.keywords) ? p.keywords : [],
    coverImage: p.cover_image || '/1.png',
    coverAlt: p.cover_alt || p.title,
    content: p.content,
  }
}

function normalizeStaticPost(p: {
  slug: string; title: string; description: string; excerpt: string; date: string;
  updatedDate?: string; author: string; authorRole: string; category: string;
  readTime: string; tags: string[]; keywords: string[]; coverImage: string; coverAlt: string;
  content: string[];
}): PublicBlogPost {
  return {
    slug: p.slug,
    title: p.title,
    description: p.description,
    excerpt: p.excerpt,
    date: p.date,
    updatedDate: p.updatedDate,
    author: p.author,
    authorRole: p.authorRole,
    category: p.category,
    readTime: p.readTime,
    tags: p.tags,
    keywords: p.keywords,
    coverImage: p.coverImage,
    coverAlt: p.coverAlt,
    content: p.content.join('\n\n'),
  }
}

/** Liste publique : DB si configurée et non vide, sinon le contenu statique. */
export async function getPublicBlogPosts(): Promise<PublicBlogPost[]> {
  const db = (await getBlogPosts()).map(normalizeDbPost)
  if (db.length > 0) return db
  const { blogPosts } = await import('@/data/blog-posts')
  return blogPosts.map(normalizeStaticPost)
}

/** Article public par slug : DB d'abord, repli sur le statique. */
export async function getPublicBlogPost(slug: string): Promise<PublicBlogPost | null> {
  const db = await getBlogPostBySlug(slug)
  if (db) return normalizeDbPost(db)
  const { blogPosts } = await import('@/data/blog-posts')
  const found = blogPosts.find((p) => p.slug === slug)
  return found ? normalizeStaticPost(found) : null
}

export async function getBlogPosts(): Promise<BlogPost[]> {
  const sql = getDb()
  if (!sql) return []
  try {
    const rows = (await sql`SELECT * FROM blog_posts ORDER BY date DESC`) as unknown as Record<string, unknown>[]
    return rows.map((r) => fromRow('blog_posts', r)) as unknown as BlogPost[]
  } catch (error) {
    console.error('getBlogPosts:', error)
    return []
  }
}

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  const sql = getDb()
  if (!sql) return null
  try {
    const rows = (await sql`SELECT * FROM blog_posts WHERE slug = ${slug}`) as unknown as Record<string, unknown>[]
    const row = rows[0]
    return row ? (fromRow('blog_posts', row) as unknown as BlogPost) : null
  } catch (error) {
    console.error('getBlogPostBySlug:', error)
    return null
  }
}

export async function getActivities(): Promise<Activity[]> {
  const sql = getDb()
  if (!sql) return []
  try {
    return (await sql`SELECT * FROM activities ORDER BY published_at DESC NULLS LAST, created_at DESC`) as unknown as Activity[]
  } catch (error) {
    console.error('getActivities:', error)
    return []
  }
}

// ─── Admin mutations (called only from authenticated API routes) ────────────

export async function createRow(table: string, body: Record<string, unknown>) {
  const sql = getDb()
  if (!TABLES[table]) throw new Error('Table inconnue')
  if (!sql) throw new Error('DATABASE_URL non configurée')
  const values = pick(table, body)
  const cols = Object.keys(values)
  if (cols.length === 0) throw new Error('Aucun champ valide')
  const { jsonCols = [] } = TABLES[table]
  const placeholders = cols.map((c, i) => (jsonCols.includes(c) ? `$${i + 1}::jsonb` : `$${i + 1}`))
  const rows = (await sql.query(
    `INSERT INTO "${table}" (${cols.map((c) => `"${c}"`).join(', ')})
     VALUES (${placeholders.join(', ')}) RETURNING *`,
    Object.values(values),
  )) as unknown as Record<string, unknown>[]
  return fromRow(table, rows[0])
}

export async function updateRow(table: string, id: string, body: Record<string, unknown>) {
  const sql = getDb()
  if (!TABLES[table]) throw new Error('Table inconnue')
  if (!sql) throw new Error('DATABASE_URL non configurée')
  const values = pick(table, body)
  const cols = Object.keys(values)
  if (cols.length === 0) throw new Error('Aucun champ valide')
  const { jsonCols = [] } = TABLES[table]
  const sets = cols
    .map((c, i) => `"${c}" = ${jsonCols.includes(c) ? `$${i + 1}::jsonb` : `$${i + 1}`}`)
    .join(', ')
  const rows = (await sql.query(
    `UPDATE "${table}" SET ${sets} WHERE id = $${cols.length + 1} RETURNING *`,
    [...Object.values(values), id],
  )) as unknown as Record<string, unknown>[]
  return rows[0] ? fromRow(table, rows[0]) : null
}

export async function deleteRow(table: string, id: string) {
  const sql = getDb()
  if (!TABLES[table]) throw new Error('Table inconnue')
  if (!sql) throw new Error('DATABASE_URL non configurée')
  await sql.query(`DELETE FROM "${table}" WHERE id = $1`, [id])
  return true
}
