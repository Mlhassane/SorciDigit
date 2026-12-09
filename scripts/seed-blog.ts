// Importe les articles statiques (src/data/blog-posts.ts) dans Neon.
// Idempotent : ignore les slugs déjà présents.
// Usage : pnpm dlx tsx scripts/seed-blog.ts
import { neon } from '@neondatabase/serverless'
import { blogPosts } from '../src/data/blog-posts'
import { readFileSync } from 'fs'

const env = readFileSync('.env.local', 'utf8')
const url = env.match(/^DATABASE_URL=(.*)$/m)?.[1]?.trim()
if (!url) {
  console.error('DATABASE_URL introuvable dans .env.local')
  process.exit(1)
}
const sql = neon(url)

;(async () => {
  let inserted = 0
  let skipped = 0
  for (const post of blogPosts) {
    const content = post.content.join('\n\n')
    const rows = await sql.query(
      `INSERT INTO blog_posts
        (slug, title, description, excerpt, date, author, author_role, category,
         tags, cover_image, cover_alt, read_time, keywords, content)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9::jsonb,$10,$11,$12,$13::jsonb,$14)
       ON CONFLICT (slug) DO NOTHING
       RETURNING id`,
      [
        post.slug, post.title, post.description, post.excerpt, post.date,
        post.author, post.authorRole, post.category,
        JSON.stringify(post.tags), post.coverImage, post.coverAlt, post.readTime,
        JSON.stringify(post.keywords), content,
      ],
    )
    if (Array.isArray(rows) && rows.length > 0) { inserted++ } else { skipped++ }
    console.log(`${rows.length ? 'INSÉRÉ' : 'SKIP'} : ${post.slug}`)
  }
  const count = await sql.query('SELECT count(*)::int AS c FROM blog_posts')
  console.log(`\nTerminé — ${inserted} insérés, ${skipped} ignorés. Total en DB : ${count[0].c}`)
})().catch((e) => { console.error('ERR', e); process.exit(1) })
