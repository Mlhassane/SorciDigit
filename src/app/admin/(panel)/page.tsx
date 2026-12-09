"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Plus, Pencil, Trash2, LogOut, Globe, Smartphone,
  X, Check, AlertTriangle, Loader2, LayoutDashboard,
  Package, Upload, Download, Image as ImageIcon,
  Sparkles, FileDown, Eye, Store, MessageSquareQuote, Images, Megaphone, Newspaper,
} from "lucide-react"
import {
  getProjects, createProject, updateProject, deleteProject,
  getTestimonials, getGalleryItems, getActivities, getBlogPosts,
  type Project,
} from "@/lib/services"
import { uploadToStorage } from "@/lib/storage"
import TestimonialsPanel from "@/components/admin/TestimonialsPanel"
import GalleryPanel from "@/components/admin/GalleryPanel"
import ActivitiesPanel from "@/components/admin/ActivitiesPanel"
import BlogPanel from "@/components/admin/BlogPanel"
import CorbelDashboard from "@/components/admin/admin"

const STORAGE_BUCKET = "projects"

// ─── Helpers ─────────────────────────────────────────────────────────────────

const COLOR_OPTIONS = [
  { label: "Bleu", value: "bg-blue-50 text-blue-500" },
  { label: "Vert", value: "bg-emerald-50 text-emerald-500" },
  { label: "Orange", value: "bg-orange-50 text-orange-500" },
  { label: "Violet", value: "bg-purple-50 text-purple-500" },
  { label: "Rose", value: "bg-pink-50 text-pink-500" },
  { label: "Indigo", value: "bg-indigo-50 text-indigo-500" },
  { label: "Jaune", value: "bg-yellow-50 text-yellow-500" },
  { label: "Gris", value: "bg-gray-100 text-gray-500" },
]

const EMPTY_PROJECT: Omit<Project, "id" | "created_at"> = {
  name: "", type: "web", description: "", category: "", developer: "Sorci Digit",
  icon: "", link: "", rating: "5.0", rating_count: "0",
  technologies: [], screenshots: [], color: "bg-blue-50 text-blue-500",
}

function TagInput({ values, onChange, placeholder }: { values: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  const [input, setInput] = useState("")
  function addTag() {
    const t = input.trim()
    if (t && !values.includes(t)) onChange([...values, t])
    setInput("")
  }
  return (
    <div className="flex flex-wrap gap-2 p-3 bg-[#fafafa] border border-gray-200 rounded-xl min-h-[48px]">
      {values.map(tag => (
        <span key={tag} className="flex items-center gap-1 bg-black text-white text-xs font-bold px-3 py-1 rounded-full grotesk">
          {tag}
          <button type="button" onClick={() => onChange(values.filter(t => t !== tag))}><X className="w-3 h-3" /></button>
        </span>
      ))}
      <input type="text" value={input} onChange={e => setInput(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" || e.key === ",") { e.preventDefault(); addTag() } }}
        onBlur={addTag} placeholder={values.length === 0 ? placeholder : ""}
        className="flex-1 min-w-[120px] bg-transparent text-sm text-black placeholder-gray-400 outline-none grotesk" />
    </div>
  )
}

// ─── Upload Drop Zone ────────────────────────────────────────────────────────
function DropZone({
  accept, label, sublabel, icon: Icon, onFile, loading, uploaded,
}: {
  accept: string; label: string; sublabel: string; icon: any;
  onFile: (file: File) => void; loading?: boolean; uploaded?: string;
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  function handleDrop(e: React.DragEvent) {
    e.preventDefault(); setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) onFile(file)
  }

  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all ${dragging ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-400 hover:bg-[#fafafa]"}`}
    >
      <input ref={ref} type="file" accept={accept} className="hidden" onChange={e => { if (e.target.files?.[0]) onFile(e.target.files[0]) }} />
      {loading ? (
        <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
      ) : uploaded ? (
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
            <Check className="w-5 h-5 text-emerald-600" />
          </div>
          <p className="text-sm font-bold text-black grotesk">{uploaded.length > 40 ? uploaded.slice(0, 37) + "..." : uploaded}</p>
          <p className="text-xs text-gray-400 grotesk">Cliquez pour changer</p>
        </div>
      ) : (
        <>
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
            <Icon className="w-5 h-5 text-gray-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-bold text-black grotesk">{label}</p>
            <p className="text-xs text-gray-400 grotesk mt-1">{sublabel}</p>
          </div>
        </>
      )}
    </div>
  )
}

// ─── Screenshot Image Uploader ────────────────────────────────────────────────
function ScreenshotUploader({ screenshots, onChange }: { screenshots: string[]; onChange: (v: string[]) => void }) {
  const ref = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)

  async function handleFiles(files: FileList | null) {
    if (!files) return
    setUploading(true)
    const urls: string[] = []
    for (const file of Array.from(files)) {
      const url = await uploadToStorage(STORAGE_BUCKET, file, "screenshots")
      if (url) urls.push(url)
    }
    onChange([...screenshots, ...urls])
    setUploading(false)
  }

  return (
    <div className="space-y-3">
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={e => handleFiles(e.target.files)} />

      {/* Existing screenshots */}
      {screenshots.length > 0 && (
        <div className="flex gap-3 flex-wrap">
          {screenshots.map((src, i) => (
            <div key={i} className="relative group">
              {src.startsWith("http") ? (
                <img src={src} alt="" className="w-20 h-36 object-cover rounded-xl border border-gray-100" />
              ) : (
                <div className={`w-20 h-36 rounded-xl bg-gradient-to-br ${src} border border-gray-100 flex items-center justify-center`}>
                  <span className="text-xs text-white/80 grotesk text-center px-1">Gradient</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => onChange(screenshots.filter((_, j) => j !== i))}
                className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={uploading}
        className="w-full border-2 border-dashed border-gray-200 rounded-2xl p-4 flex items-center justify-center gap-2 text-sm text-gray-500 grotesk font-bold hover:border-gray-400 hover:bg-[#fafafa] transition-all disabled:opacity-50"
      >
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
        {uploading ? "Téléversement..." : "Ajouter des captures d'écran"}
      </button>
    </div>
  )
}

// ─── URL Auto-Fetch Section ───────────────────────────────────────────────────
function WebUrlFetch({ onFetched }: { onFetched: (data: { title: string; description: string; image: string; favicon: string }) => void }) {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [preview, setPreview] = useState<{ title: string; description: string; image: string; favicon: string } | null>(null)

  async function fetchMeta() {
    if (!url) return
    setLoading(true); setError(""); setPreview(null)
    try {
      const res = await fetch("/api/fetch-url-meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setPreview(data)
    } catch (e: any) {
      setError("Impossible de charger ce site. Vérifiez l'URL.")
    }
    setLoading(false)
  }

  function applyFetch() {
    if (preview) { onFetched(preview) }
  }

  return (
    <div className="space-y-3">
      <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider flex items-center gap-1.5">
        <Globe className="w-3.5 h-3.5" /> URL du site *
      </label>
      <div className="flex gap-2">
        <input
          type="url" value={url} onChange={e => setUrl(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); fetchMeta() } }}
          placeholder="https://votre-projet.com"
          className="flex-1 bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors"
        />
        <button
          type="button" onClick={fetchMeta} disabled={loading || !url}
          className="flex items-center gap-2 bg-black text-white font-bold px-4 py-3 rounded-xl grotesk text-sm hover:bg-gray-900 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? "..." : "Charger"}
        </button>
      </div>

      {error && (
        <p className="text-red-500 text-xs grotesk flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5" /> {error}
        </p>
      )}

      {preview && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="border border-emerald-200 bg-emerald-50 rounded-2xl overflow-hidden"
        >
          {preview.image && (
            <img src={preview.image} alt="" className="w-full h-32 object-cover" />
          )}
          <div className="p-4">
            <div className="flex items-start gap-3">
              {preview.favicon && <img src={preview.favicon} alt="" className="w-8 h-8 rounded-lg flex-shrink-0" />}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-black text-sm grotesk truncate">{preview.title || "Sans titre"}</p>
                <p className="text-gray-500 text-xs grotesk mt-1 line-clamp-2">{preview.description || "Aucune description"}</p>
              </div>
            </div>
            <button
              type="button" onClick={applyFetch}
              className="mt-3 w-full flex items-center justify-center gap-2 bg-black text-white font-bold py-2.5 rounded-xl grotesk text-xs hover:bg-gray-900 transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Appliquer ces informations
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// ─── Store URL Auto-Fetch (Google Play / App Store) ──────────────────────────
function StoreUrlFetch({ onFetched }: {
  onFetched: (data: { name: string; description: string; icon: string; screenshot: string }) => void
}) {
  const [url, setUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [preview, setPreview] = useState<{ name: string; description: string; icon: string; screenshot: string } | null>(null)

  async function fetchStore() {
    if (!url) return
    setLoading(true); setError(""); setPreview(null)
    try {
      const res = await fetch("/api/fetch-url-meta", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setPreview({
        name: data.title?.replace(/ - (Applications|Apps) sur Google Play.*$/i, "").replace(/ on the App Store.*$/i, "").trim() || "",
        description: data.description || "",
        icon: data.image || "",
        screenshot: data.image || "",
      })
    } catch {
      setError("Impossible de charger la page du store. Vérifiez l'URL.")
    }
    setLoading(false)
  }

  return (
    <div className="space-y-3">
      <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider flex items-center gap-1.5">
        <Store className="w-3.5 h-3.5" /> Lien Play Store ou App Store <span className="normal-case font-normal">(optionnel)</span>
      </label>
      <div className="flex gap-2">
        <input
          type="url" value={url} onChange={e => setUrl(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); fetchStore() } }}
          placeholder="https://play.google.com/store/apps/details?id=..."
          className="flex-1 bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors"
        />
        <button
          type="button" onClick={fetchStore} disabled={loading || !url}
          className="flex items-center gap-2 bg-black text-white font-bold px-4 py-3 rounded-xl grotesk text-sm hover:bg-gray-900 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? "..." : "Charger"}
        </button>
      </div>

      {error && <p className="text-red-500 text-xs grotesk flex items-center gap-1"><AlertTriangle className="w-3.5 h-3.5" /> {error}</p>}

      {preview && (
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="border border-emerald-200 bg-emerald-50 rounded-2xl overflow-hidden"
        >
          <div className="p-4">
            <div className="flex items-start gap-3">
              {preview.icon && <img src={preview.icon} alt="" className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 border border-gray-100" />}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-black text-sm grotesk">{preview.name || "Nom introuvable"}</p>
                <p className="text-gray-500 text-xs grotesk mt-1 line-clamp-2">{preview.description || ""}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onFetched(preview)}
              className="mt-3 w-full flex items-center justify-center gap-2 bg-black text-white font-bold py-2.5 rounded-xl grotesk text-xs hover:bg-gray-900 transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Appliquer ces informations
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

// ─── APK Upload Section ───────────────────────────────────────────────────────
function ApkUpload({ onUploaded }: { onUploaded: (url: string, suggestedName: string) => void }) {
  const [uploading, setUploading] = useState(false)
  const [filename, setFilename] = useState("")
  const [url, setUrl] = useState("")

  async function handleApk(file: File) {
    setUploading(true)
    const uploadedUrl = await uploadToStorage(STORAGE_BUCKET, file, "apks")
    setUploading(false)
    if (uploadedUrl) {
      // Suggest name from filename: "mon-app-v1.2.apk" → "Mon App"
      const base = file.name.replace(/\.apk$/i, "").replace(/[-_v]?\d+[\d.]*$/, "")
        .replace(/[-_]/g, " ").replace(/\b\w/g, l => l.toUpperCase()).trim()
      setFilename(file.name)
      setUrl(uploadedUrl)
      onUploaded(uploadedUrl, base)
    }
  }

  return (
    <div className="space-y-3">
      <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider flex items-center gap-1.5">
        <FileDown className="w-3.5 h-3.5" /> Fichier APK
      </label>
      <DropZone
        accept=".apk,application/vnd.android.package-archive"
        label="Déposez votre fichier APK"
        sublabel="Cliquez ou glissez-déposez · Max 50MB"
        icon={Upload}
        onFile={handleApk}
        loading={uploading}
        uploaded={filename || undefined}
      />
      {url && (
        <a href={url} target="_blank" className="flex items-center gap-2 text-xs text-blue-500 grotesk hover:underline">
          <Eye className="w-3.5 h-3.5" /> Vérifier le lien de téléchargement
        </a>
      )}
    </div>
  )
}

// ─── Project Modal ────────────────────────────────────────────────────────────
function ProjectModal({ project, onClose, onSave }: {
  project: Partial<Project> | null; onClose: () => void; onSave: () => void
}) {
  const isEditing = !!project?.id
  const [form, setForm] = useState<Omit<Project, "id" | "created_at">>(
    project ? {
      name: project.name || "", type: project.type || "web",
      description: project.description || "", category: project.category || "",
      developer: project.developer || "Sorci Digit", icon: project.icon || "",
      link: project.link || "", rating: project.rating || "5.0",
      rating_count: project.rating_count || "0",
      technologies: project.technologies || [],
      screenshots: project.screenshots || [],
      color: project.color || "bg-blue-50 text-blue-500",
    } : { ...EMPTY_PROJECT }
  )
  const [saving, setSaving] = useState(false)
  const [err, setErr] = useState("")

  function set(field: string, value: any) { setForm(f => ({ ...f, [field]: value })) }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name || !form.description) { setErr("Nom et description sont requis."); return }
    setSaving(true); setErr("")
    const ok = isEditing && project?.id
      ? !!(await updateProject(project.id, form))
      : !!(await createProject(form))
    setSaving(false)
    if (ok) onSave()
    else setErr("Erreur lors de la sauvegarde. Vérifiez DATABASE_URL / la console Neon.")
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 16 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative z-10 w-full max-w-2xl bg-white rounded-[2rem] shadow-2xl max-h-[92vh] overflow-y-auto"
      >
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-8 pt-8 pb-5 border-b border-gray-100">
          <div>
            <p className="text-[10px] font-bold tracking-[0.3em] text-gray-400 uppercase grotesk mb-1">
              {isEditing ? "Modifier le projet" : "Nouveau projet"}
            </p>
            <h2 className="text-2xl font-bold text-black serif italic">
              {isEditing ? form.name : "Ajouter un projet"}
            </h2>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        <form onSubmit={handleSave} className="px-8 pb-8 pt-6 space-y-6">

          {/* Type selector */}
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: "web", label: "Web / Plateforme", icon: Globe },
              { value: "mobile", label: "Application Mobile", icon: Smartphone },
            ] as const).map(({ value, label, icon: Icon }) => (
              <button key={value} type="button" onClick={() => set("type", value)}
                className={`flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm grotesk border-2 transition-all ${form.type === value ? "border-black bg-black text-white" : "border-gray-200 text-gray-500 hover:border-gray-400"}`}>
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {/* ── WEB FIELDS ─────────────────────────────────────────── */}
          {form.type === "web" && (
            <div className="space-y-5 p-5 bg-blue-50/50 border border-blue-100 rounded-2xl">
              <WebUrlFetch onFetched={data => {
                if (data.title) set("name", data.title)
                if (data.description) set("description", data.description)
                if (data.image) set("screenshots", [...(form.screenshots || []), data.image])
                if (data.favicon) set("icon", data.favicon || form.icon)
              }} />
              <p className="text-[11px] text-blue-500 grotesk font-medium -mt-2">
                ✦ Saisissez l'URL et cliquez "Charger" pour remplir automatiquement les informations.
              </p>
            </div>
          )}

          {/* ── MOBILE APK ─────────────────────────────────────────── */}
          {form.type === "mobile" && (
            <div className="space-y-5 p-5 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
              <StoreUrlFetch onFetched={data => {
                if (data.name) set("name", data.name)
                if (data.description) set("description", data.description)
                if (data.icon) set("icon", data.icon)
                if (data.screenshot) set("screenshots", [data.screenshot, ...(form.screenshots || [])])
              }} />
              <div className="border-t border-emerald-200 pt-4">
                <ApkUpload onUploaded={(url, name) => {
                  set("link", url)
                  if (!form.name) set("name", name)
                }} />
              </div>
              {form.link?.endsWith(".apk") && (
                <div className="flex items-center gap-2 bg-emerald-100 rounded-xl px-4 py-3">
                  <Download className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-emerald-700 grotesk">APK prêt au téléchargement</p>
                    <a href={form.link} target="_blank" className="text-[11px] text-emerald-600 grotesk hover:underline truncate block">{form.link}</a>
                  </div>
                </div>
              )}
              <p className="text-[11px] text-emerald-600 grotesk font-medium">
                ✦ Entrez le lien du store pour charger les infos automatiquement, puis déposez l'APK pour le téléchargement direct.
              </p>
            </div>
          )}

          {/* ── COMMON FIELDS ───────────────────────────────────────── */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Nom *</label>
              <input value={form.name} onChange={e => set("name", e.target.value)} placeholder="ex: DocuFlow"
                className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Icône (emoji ou URL)</label>
              <input value={form.icon} onChange={e => set("icon", e.target.value)} placeholder="📄 ou https://..."
                className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Catégorie</label>
              <input value={form.category} onChange={e => set("category", e.target.value)} placeholder="ex: Plateforme SaaS, Santé et forme..."
                className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
            </div>
            <div className="col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Description *</label>
              <textarea value={form.description} onChange={e => set("description", e.target.value)} rows={3} placeholder="Décrivez le projet..."
                className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors resize-none" />
            </div>

            {/* Web: manual URL if not auto-fetched */}
            {form.type === "web" && (
              <div className="col-span-2 space-y-1">
                <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">URL du projet</label>
                <input value={form.link} onChange={e => set("link", e.target.value)} placeholder="https://..."
                  className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
              </div>
            )}

            {/* Mobile extra fields */}
            {form.type === "mobile" && (
              <>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Note</label>
                  <input value={form.rating} onChange={e => set("rating", e.target.value)} placeholder="4.9"
                    className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Nb d'avis</label>
                  <input value={form.rating_count} onChange={e => set("rating_count", e.target.value)} placeholder="1.2k"
                    className="w-full bg-[#fafafa] border border-gray-200 rounded-xl px-4 py-3 text-sm text-black grotesk placeholder-gray-400 focus:outline-none focus:border-black transition-colors" />
                </div>
              </>
            )}

            {/* Technologies */}
            <div className="col-span-2 space-y-1">
              <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Technologies <span className="normal-case font-normal">(Entrée pour valider)</span></label>
              <TagInput values={form.technologies} onChange={v => set("technologies", v)} placeholder="Next.js, Flutter, Supabase..." />
            </div>

            {/* Screenshots */}
            <div className="col-span-2 space-y-2">
              <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">
                {form.type === "mobile" ? "Captures d'écran (images)" : "Aperçu du projet (images)"}
              </label>
              <ScreenshotUploader screenshots={form.screenshots} onChange={v => set("screenshots", v)} />
            </div>

            {/* Color (web only) */}
            {form.type === "web" && (
              <div className="col-span-2 space-y-2">
                <label className="text-xs font-bold text-gray-500 grotesk uppercase tracking-wider">Couleur de la carte</label>
                <div className="grid grid-cols-4 gap-2">
                  {COLOR_OPTIONS.map(c => (
                    <button key={c.value} type="button" onClick={() => set("color", c.value)}
                      className={`py-2 rounded-xl text-xs font-bold grotesk border-2 transition-all ${c.value} ${form.color === c.value ? "border-black scale-95" : "border-transparent hover:border-gray-300"}`}>
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {err && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-500 text-sm grotesk rounded-xl px-4 py-3">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" /> {err}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3.5 rounded-xl border-2 border-gray-200 text-gray-600 font-bold grotesk text-sm hover:border-gray-300 transition-colors">
              Annuler
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-black text-white font-bold grotesk text-sm hover:bg-gray-900 transition-colors disabled:opacity-50">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {saving ? "Sauvegarde..." : isEditing ? "Mettre à jour" : "Créer le projet"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

// ─── Delete Modal ─────────────────────────────────────────────────────────────
function DeleteModal({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
        className="relative z-10 bg-white rounded-[2rem] p-10 max-w-sm w-full shadow-2xl text-center">
        <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-7 h-7 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-black serif italic mb-2">Supprimer le projet ?</h3>
        <p className="text-gray-500 grotesk text-sm mb-8">
          Vous êtes sur le point de supprimer <strong className="text-black">«{name}»</strong>. Cette action est irréversible.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-bold grotesk text-sm hover:border-gray-300 transition-colors">Annuler</button>
          <button onClick={onConfirm} className="flex-1 py-3 rounded-xl bg-red-500 text-white font-bold grotesk text-sm hover:bg-red-600 transition-colors">Supprimer</button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Project Row ──────────────────────────────────────────────────────────────
function ProjectRow({ project, onEdit, onDelete }: { project: Project; onEdit: () => void; onDelete: () => void }) {
  const icon = project.icon
  const isUrl = icon?.startsWith("http")
  return (
    <tr className="border-t border-gray-50 hover:bg-[#fafafa] transition-colors group">
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          {isUrl ? (
            <img src={icon} alt="" className="w-9 h-9 rounded-xl object-cover flex-shrink-0" />
          ) : (
            <span className="text-2xl flex-shrink-0">{icon}</span>
          )}
          <div>
            <p className="font-bold text-black text-sm">{project.name}</p>
            <p className="text-gray-400 grotesk text-xs">{project.category}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-4">
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold grotesk ${project.type === "web" ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-emerald-600"}`}>
          {project.type === "web" ? <Globe className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
          {project.type === "web" ? "Web" : "Mobile"}
        </span>
      </td>
      <td className="px-4 py-4 hidden md:table-cell">
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {(project.technologies || []).slice(0, 3).map(t => (
            <span key={t} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-500 grotesk">{t}</span>
          ))}
          {(project.technologies || []).length > 3 && (
            <span className="text-xs text-gray-400 grotesk">+{project.technologies!.length - 3}</span>
          )}
        </div>
      </td>
      <td className="px-4 py-4 hidden lg:table-cell">
        {project.link ? (
          project.type === "mobile" ? (
            <a href={project.link} target="_blank" className="flex items-center gap-1 text-xs text-emerald-600 grotesk hover:underline font-bold">
              <Download className="w-3 h-3" /> Télécharger APK
            </a>
          ) : (
            <a href={project.link} target="_blank" className="text-xs text-blue-500 grotesk hover:underline truncate max-w-[160px] block">
              {project.link.replace(/^https?:\/\//, "")}
            </a>
          )
        ) : (
          <span className="text-gray-300 text-xs grotesk">—</span>
        )}
      </td>
      <td className="px-6 py-4 text-right">
        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onEdit} className="w-8 h-8 bg-gray-100 hover:bg-black hover:text-white rounded-lg flex items-center justify-center transition-all">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={onDelete} className="w-8 h-8 bg-gray-100 hover:bg-red-500 hover:text-white rounded-lg flex items-center justify-center transition-all">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  )
}

// ─── SorciDigit dashboard + workspace ──────────────────────────────────────────
type SiteStats = {
  projects: number
  web: number
  mobile: number
  testimonials: number
  gallery: number
  activities: number
  blog: number
}

const EMPTY_SITE_STATS: SiteStats = { projects: 0, web: 0, mobile: 0, testimonials: 0, gallery: 0, activities: 0, blog: 0 }

function useSiteStats() {
  const [stats, setStats] = useState<SiteStats>(EMPTY_SITE_STATS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let live = true
    async function load() {
      setLoading(true)
      try {
        const [projects, testimonials, gallery, activities, blog] = await Promise.all([
          getProjects(), getTestimonials(), getGalleryItems(), getActivities(), getBlogPosts(),
        ])
        if (!live) return
        setStats({
          projects: projects.length,
          web: projects.filter(p => p.type === "web").length,
          mobile: projects.filter(p => p.type === "mobile").length,
          testimonials: testimonials.length,
          gallery: gallery.length,
          activities: activities.length,
          blog: blog.length,
        })
      } catch {
        if (live) setStats(EMPTY_SITE_STATS)
      } finally {
        if (live) setLoading(false)
      }
    }
    load()
    return () => { live = false }
  }, [])

  return { stats, loading }
}

function SiteDashboardView() {
  const { stats, loading } = useSiteStats()
  const cards = [
    { label: "Projets", value: stats.projects, meta: `${stats.web} web · ${stats.mobile} mobile`, icon: <Package className="h-4 w-4" /> },
    { label: "Témoignages", value: stats.testimonials, meta: "Social proof", icon: <MessageSquareQuote className="h-4 w-4" /> },
    { label: "Galerie", value: stats.gallery, meta: "Images et vidéos", icon: <Images className="h-4 w-4" /> },
    { label: "Activités", value: stats.activities, meta: "Nouveautés et événements", icon: <Megaphone className="h-4 w-4" /> },
    { label: "Blog", value: stats.blog, meta: "Articles publiés", icon: <Newspaper className="h-4 w-4" /> },
  ]

  return (
    <div className="flex flex-col gap-4">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Contenu du site">
        {cards.map(card => (
          <div key={card.label} className="cb-pane grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px]">
            <p className="cb-muted flex items-center gap-2 text-[12.5px] font-semibold">{card.icon}{card.label}</p>
            <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]">{loading ? "—" : card.value}</p>
            <p className="cb-faint truncate text-[12.5px]">{card.meta}</p>
          </div>
        ))}
      </section>

      <section className="cb-pane rounded-[22px] p-5 sm:p-6" aria-label="Sections">
        <h2 className="mb-4 text-[15px] font-semibold">Gestion du site</h2>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {["Projets et réalisations", "Témoignages clients", "Galerie média", "Activités", "Blog", "Réglages", "Contenu public"].map(item => (
            <div key={item} className="rounded-[14px] bg-[var(--cb-glass-2)] px-4 py-3 text-[13px] shadow-[inset_0_0_0_1px_var(--cb-line)]">{item}</div>
          ))}
        </div>
      </section>
    </div>
  )
}

function SiteWorkspaceView() {
  const { stats, loading } = useSiteStats()
  const checklist = [
    { label: "Au moins un projet", done: stats.projects > 0 },
    { label: "Un projet web", done: stats.web > 0 },
    { label: "Un projet mobile", done: stats.mobile > 0 },
    { label: "Un témoignage", done: stats.testimonials > 0 },
    { label: "Un média en galerie", done: stats.gallery > 0 },
    { label: "Une activité", done: stats.activities > 0 },
    { label: "Un article de blog", done: stats.blog > 0 },
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <section className="cb-pane rounded-[22px] p-5 sm:p-6" aria-label="Contenu">
        <p className="cb-muted mb-1 text-[12.5px] font-semibold">Workspace Sorci Digit</p>
        <h2 className="mb-4 text-[22px] font-semibold tracking-[-0.025em]">Contenu du site</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["Projets", stats.projects], ["Témoignages", stats.testimonials], ["Galerie", stats.gallery],
            ["Activités", stats.activities], ["Blog", stats.blog], ["Web / mobile", `${stats.web} / ${stats.mobile}`],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-[16px] bg-[var(--cb-surface-2)] p-4">
              <p className="cb-muted text-xs font-semibold">{label}</p>
              <p className="mt-1 text-xl font-semibold">{loading ? "—" : value}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cb-pane rounded-[22px] p-5 sm:p-6" aria-label="Checklist">
        <h2 className="mb-4 text-[15px] font-semibold">Checklist publication</h2>
        <ul className="m-0 grid list-none gap-2.5 p-0">
          {checklist.map(item => (
            <li key={item.label} className="flex items-center gap-3 text-[13.5px]">
              <span className={`grid h-6 w-6 place-items-center rounded-full ${item.done ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "bg-[var(--cb-surface-2)] text-[var(--cb-faint)]"}`}>
                {item.done ? <Check className="h-3.5 w-3.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
              </span>
              <span className={item.done ? "" : "cb-muted"}>{item.label}</span>
            </li>
          ))}
        </ul>
        <a href="/" target="_blank" rel="noopener noreferrer" className="cb-btn mt-5 w-full"><Globe className="h-4 w-4" /> Voir le site</a>
      </section>
    </div>
  )
}

function SiteSettingsView() {
  const facts = [
    ["Site", "https://www.sorcidigit.com"],
    ["Email", "contact@sorcidigit.com"],
    ["Téléphone", "+227 77042181"],
    ["WhatsApp", "https://wa.me/22777042181"],
    ["Instagram", "https://instagram.com/sorci_digit"],
    ["LinkedIn", "https://www.linkedin.com/company/sorci-digit/"],
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="cb-pane rounded-[22px] p-5 sm:p-6" aria-label="Site">
        <h2 className="mb-4 text-[15px] font-semibold">Sorci Digit</h2>
        <dl className="m-0 grid gap-3">
          {facts.map(([label, value]) => (
            <div key={label} className="rounded-[14px] bg-[var(--cb-surface-2)] px-4 py-3">
              <dt className="cb-muted text-xs font-semibold">{label}</dt>
              <dd className="m-0 mt-1 break-all text-[13px]">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="cb-pane rounded-[22px] p-5 sm:p-6" aria-label="Sections">
        <h2 className="mb-4 text-[15px] font-semibold">Raccourcis</h2>
        <div className="grid gap-2">
          {[
            ["Accueil", "/"], ["Projets", "/portfolio"], ["Services", "/services"], ["Blog", "/blog"],
            ["Contact", "/contact"], ["Démarrer un projet", "/get-started"],
          ].map(([label, href]) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between rounded-[14px] px-4 py-3 text-[13px] transition-colors hover:bg-[var(--cb-surface-2)]">
              {label}<span className="cb-faint">ouvrir</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

// ─── SorciDigit Projects (Corbel view) ─────────────────────────────────────────
function ProjectsView({ onToast }: { onToast: (m: string, t?: "success" | "error") => void }) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<"all" | "web" | "mobile">("all")
  const [editingProject, setEditingProject] = useState<Partial<Project> | null | undefined>(undefined)
  const [deletingProject, setDeletingProject] = useState<Project | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const data = await getProjects()
    setProjects(data)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function handleDelete() {
    if (!deletingProject?.id) return
    const name = deletingProject.name
    const ok = await deleteProject(deletingProject.id)
    setDeletingProject(null)
    if (ok) { onToast(`«${name}» supprimé.`); load() }
    else onToast("Erreur lors de la suppression.", "error")
  }

  const filtered = filter === "all" ? projects : projects.filter(p => p.type === filter)
  const webCount = projects.filter(p => p.type === "web").length
  const mobileCount = projects.filter(p => p.type === "mobile").length

  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Project figures" className="grid grid-cols-3 gap-4 max-sm:gap-2.5">
        {[
          { label: "Total", value: projects.length, icon: <Package className="w-5 h-5" /> },
          { label: "Web", value: webCount, icon: <Globe className="w-5 h-5" /> },
          { label: "Mobile", value: mobileCount, icon: <Smartphone className="w-5 h-5" /> },
        ].map(stat => (
          <div key={stat.label} className="cb-pane grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4">
            <p className="cb-muted text-[12.5px] font-semibold">{stat.label}</p>
            <p className="text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]">{loading ? "—" : stat.value}</p>
            <span className="cb-faint [&_svg]:h-4 [&_svg]:w-4" aria-hidden="true">{stat.icon}</span>
          </div>
        ))}
      </section>

      <section className="cb-pane overflow-hidden rounded-[22px]" aria-label="Projects">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cb-line)] px-4 py-3.5 sm:px-5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Project type">
            {([["all", "Tous"], ["web", "Web"], ["mobile", "Mobile"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}
                className={`h-8 rounded-full px-[13px] text-[12.5px] font-semibold transition-colors ${filter === id ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "cb-muted bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:text-[var(--cb-text)]"}`}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setEditingProject({})} className="cb-btn h-9 px-4 text-xs">
            <Plus className="h-3.5 w-3.5" /> Ajouter
          </button>
        </div>

        {loading ? (
          <div className="grid place-items-center py-20"><Loader2 className="h-8 w-8 animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="cb-muted grid place-items-center gap-1.5 px-4 py-14 text-center">
            <b className="font-semibold text-[var(--cb-text)]">Aucun projet</b>
            <span className="text-sm">Commencez par ajouter votre premier projet.</span>
          </div>
        ) : (
          <div className="cb-scroll overflow-x-auto">
            <table className="w-full border-collapse text-[13.5px]">
              <thead>
                <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                  {["Projet", "Type", "Technologies", "Lien / APK", "Actions"].map((h, i) => (
                    <th key={h} scope="col" className={`px-4 py-2.5 font-semibold ${i === 2 ? "hidden md:table-cell" : ""} ${i === 3 ? "hidden lg:table-cell" : ""} ${i === 4 ? "text-right" : ""}`}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(project => (
                  <ProjectRow key={project.id} project={project}
                    onEdit={() => setEditingProject(project)}
                    onDelete={() => setDeletingProject(project)} />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AnimatePresence>
        {editingProject !== undefined && (
          <ProjectModal
            project={!editingProject || Object.keys(editingProject).length === 0 ? null : editingProject}
            onClose={() => setEditingProject(undefined)}
            onSave={() => { setEditingProject(undefined); onToast("Projet sauvegardé !"); load() }}
          />
        )}
        {deletingProject && (
          <DeleteModal name={deletingProject.name} onConfirm={handleDelete} onCancel={() => setDeletingProject(null)} />
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)

  function showToast(message: string, type: "success" | "error" = "success") {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3500)
  }

  return (
    <>
      <CorbelDashboard
        storeName="Sorci Digit"
        ownerName="Sorci Digit"
        className="cb-sorci-admin"
        renderView={{
          dashboard: <SiteDashboardView />,
          workspace: <SiteWorkspaceView />,
          settings: <SiteSettingsView />,
          orders: <ProjectsView onToast={showToast} />,
          products: <TestimonialsPanel onToast={showToast} />,
          customers: <GalleryPanel onToast={showToast} />,
          messages: <ActivitiesPanel onToast={showToast} />,
          analytics: <BlogPanel onToast={showToast} />,
        }}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-bold shadow-lg ${toast.type === "success" ? "bg-black text-white" : "bg-red-500 text-white"}`}
          >
            {toast.type === "success" ? <Check className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
