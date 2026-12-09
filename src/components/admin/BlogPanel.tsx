"use client"

import React, { useCallback, useEffect, useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Plus, Pencil, Trash2, Loader2, Check, Newspaper, ExternalLink } from "lucide-react"
import {
  getBlogPosts,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  type BlogPost,
} from "@/lib/services"
import { Modal, ConfirmDelete, ImageUploadButton, inputClass, labelClass } from "./shared"

const EMPTY = {
  slug: "", title: "", description: "", excerpt: "", date: new Date().toISOString().slice(0, 10),
  author: "Sorci Digit", author_role: "Agence Digitale", category: "",
  tags: "", keywords: "", cover_image: "/1.png", cover_alt: "", read_time: "5 min", content: "",
}

function slugify(s: string) {
  return s
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
}

export default function BlogPanel({ onToast }: { onToast: (m: string, t?: "success" | "error") => void }) {
  const [items, setItems] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<BlogPost> | null | undefined>(undefined)
  const [deleting, setDeleting] = useState<BlogPost | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setItems(await getBlogPosts())
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete() {
    if (!deleting?.id) return
    const ok = await deleteBlogPost(deleting.id)
    setDeleting(null)
    if (ok) { onToast("Article supprimé."); load() } else onToast("Erreur lors de la suppression.", "error")
  }

  return (
    <div className="bg-white rounded-[2rem] border border-gray-100 shadow-[0_4px_24px_rgba(0,0,0,0.03)] overflow-hidden">
      <div className="px-6 py-5 border-b border-gray-50 flex items-center justify-between gap-4">
        <span className="text-xs text-gray-400 grotesk font-medium">{items.length} article{items.length > 1 ? "s" : ""}</span>
        <button onClick={() => setEditing({})}
          className="flex items-center gap-2 bg-black text-white font-bold px-4 py-2.5 rounded-full grotesk text-xs hover:bg-gray-900 transition-all">
          <Plus className="w-3.5 h-3.5" /> Ajouter
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-gray-300 mb-3" />
          <p className="text-gray-400 grotesk text-sm">Chargement...</p>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center px-6">
          <Newspaper className="w-10 h-10 text-gray-200 mb-4" />
          <p className="text-gray-500 grotesk text-sm font-medium mb-1">Aucun article</p>
          <p className="text-gray-400 grotesk text-xs">Rédigez votre premier article — il apparaîtra sur /blog.</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-50">
          {items.map((p) => (
            <li key={p.id} className="px-6 py-4 flex items-center gap-4 hover:bg-[#fafafa] transition-colors">
              <div className="w-9 h-9 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold grotesk flex-shrink-0 uppercase">
                {(p.category || "?").slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-black leading-snug line-clamp-1">{p.title}</p>
                <p className="text-xs text-gray-400 grotesk mt-0.5">
                  {p.date ? new Date(p.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : ""}
                  {p.read_time && <span className="ml-2">· {p.read_time}</span>}
                  <a href={`/blog/${p.slug}`} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline inline-flex items-center gap-1 ml-2">
                    Voir <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => setEditing(p)} className="w-8 h-8 bg-gray-100 hover:bg-black hover:text-white rounded-lg flex items-center justify-center transition-all" aria-label="Modifier">
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={() => setDeleting(p)} className="w-8 h-8 bg-gray-100 hover:bg-red-500 hover:text-white rounded-lg flex items-center justify-center transition-all" aria-label="Supprimer">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AnimatePresence>
        {editing !== undefined && (
          <BlogModal
            item={editing}
            onClose={() => setEditing(undefined)}
            onSave={() => { setEditing(undefined); onToast("Article sauvegardé !"); load() }}
            onError={(m) => onToast(m, "error")}
          />
        )}
        {deleting && <ConfirmDelete name={deleting.title} onConfirm={handleDelete} onCancel={() => setDeleting(null)} />}
      </AnimatePresence>
    </div>
  )
}

function BlogModal({
  item,
  onClose,
  onSave,
  onError,
}: {
  item: Partial<BlogPost> | null
  onClose: () => void
  onSave: () => void
  onError: (m: string) => void
}) {
  const isEditing = !!item?.id
  const [form, setForm] = useState({
    ...EMPTY,
    ...(item || {}),
    tags: (item?.tags || []).join(", "),
    keywords: (item?.keywords || []).join(", "),
  })
  const [slugTouched, setSlugTouched] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const set = (field: string, value: string) => setForm((f) => ({ ...f, [field]: value }))

  function setTitle(v: string) {
    setForm((f) => ({
      ...f,
      title: v,
      slug: slugTouched ? f.slug : slugify(v),
    }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim() || !form.content.trim()) { onError("Le titre et le contenu sont requis."); return }
    const slug = (form.slug || slugify(form.title)).trim()
    if (!slug) { onError("Le slug est invalide."); return }
    setSaving(true)
    const split = (s: string) => s.split(",").map((t) => t.trim()).filter(Boolean)
    const payload = {
      ...form,
      slug,
      description: form.description.trim() || form.excerpt.trim(),
      excerpt: form.excerpt.trim() || form.description.trim(),
      cover_alt: form.cover_alt.trim() || form.title.trim(),
      tags: split(form.tags),
      keywords: split(form.keywords),
      updated_date: isEditing ? new Date().toISOString().slice(0, 10) : undefined,
    }
    const ok = isEditing && item?.id
      ? await updateBlogPost(item.id, payload)
      : await createBlogPost(payload as Omit<BlogPost, "id" | "created_at">)
    setSaving(false)
    if (ok) onSave()
    else onError("Erreur lors de la sauvegarde. Slug déjà utilisé ou DB indisponible.")
  }

  return (
    <Modal
      title={isEditing ? "Modifier l'article" : "Rédiger un article"}
      subtitle="Blog Sorci Digit"
      onClose={onClose}
      wide
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className={labelClass}>Titre *</label>
          <input value={form.title} onChange={(e) => setTitle(e.target.value)} required placeholder="Les 5 erreurs ..." className={inputClass} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Slug *</label>
            <input value={form.slug} onChange={(e) => { setSlugTouched(true); set("slug", e.target.value) }} required placeholder="mon-article" className={`${inputClass} font-mono text-xs`} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Catégorie</label>
            <input value={form.category} onChange={(e) => set("category", e.target.value)} placeholder="SEO, Dev Web..." className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Date</label>
            <input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Temps de lecture</label>
            <input value={form.read_time} onChange={(e) => set("read_time", e.target.value)} placeholder="8 min" className={inputClass} />
          </div>
        </div>
        <div className="space-y-1">
          <label className={labelClass}>Extrait (2 phrases, affiché sur /blog)</label>
          <textarea value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} rows={2} className={`${inputClass} resize-none`} />
        </div>
        <div className="space-y-1">
          <label className={labelClass}>Description SEO (meta description)</label>
          <textarea value={form.description} onChange={(e) => set("description", e.target.value)} rows={2} className={`${inputClass} resize-none`} />
        </div>
        <div className="space-y-2">
          <label className={labelClass}>Image de couverture</label>
          {form.cover_image && (
            <img src={form.cover_image} alt={form.cover_alt || "cover"} className="w-full h-36 object-cover rounded-2xl border border-gray-100" />
          )}
          <ImageUploadButton onUploaded={(url) => set("cover_image", url)} />
          <input value={form.cover_image} onChange={(e) => set("cover_image", e.target.value)} placeholder="https://... (ou /1.png)" className={inputClass} />
        </div>
        <div className="space-y-1">
          <label className={labelClass}>Contenu Markdown *</label>
          <textarea
            value={form.content}
            onChange={(e) => set("content", e.target.value)}
            rows={14}
            required
            placeholder={"Intro...\n\n## 1. Premier point\nTexte avec **gras**, [lien](https://...) et listes :\n\n- item 1\n- item 2\n\n## 2. ..."}
            className={`${inputClass} font-mono text-xs leading-relaxed`}
          />
          <p className="text-[10px] text-gray-400 grotesk">## Titres · **gras** · [lien](url) · - liste · ```code```</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className={labelClass}>Tags (virgules)</label>
            <input value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="SEO Niger, marketing digital" className={inputClass} />
          </div>
          <div className="space-y-1">
            <label className={labelClass}>Mots-clés SEO (virgules)</label>
            <input value={form.keywords} onChange={(e) => set("keywords", e.target.value)} placeholder="agence digitale Niger, ..." className={inputClass} />
          </div>
        </div>
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onClose} className="flex-1 py-3.5 rounded-xl border-2 border-gray-200 text-gray-600 font-bold grotesk text-sm hover:border-gray-300 transition-colors">Annuler</button>
          <button type="submit" disabled={saving} className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-black text-white font-bold grotesk text-sm hover:bg-gray-900 transition-colors disabled:opacity-50">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {isEditing ? "Mettre à jour" : "Publier"}
          </button>
        </div>
      </form>
    </Modal>
  )
}
