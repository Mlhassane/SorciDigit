import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Page introuvable | Sorci Digit",
  description: "La page que vous cherchez n'existe pas ou a été déplacée.",
  robots: { index: false, follow: false },
}

export default function NotFound() {
  return (
    <div className="min-h-[80vh] bg-[#fafafa] text-black flex items-center justify-center px-4 pt-32 pb-24 font-sans">
      <div className="max-w-xl mx-auto text-center">
        <p className="text-[10px] md:text-xs font-bold tracking-[0.3em] text-gray-400 uppercase mb-6 grotesk">
          Erreur 404
        </p>
        <h1 className="text-5xl md:text-7xl font-medium mb-6 tracking-tight serif italic leading-[1.05]">
          Page <span className="not-italic font-bold">introuvable.</span>
        </h1>
        <p className="text-gray-500 text-lg md:text-xl grotesk leading-relaxed mb-10">
          La page que vous cherchez n&apos;existe pas, a été déplacée ou son adresse a changé.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-black text-white rounded-full font-bold grotesk transition-all hover:scale-[1.02] hover:bg-gray-800 active:scale-95"
          >
            Retour à l&apos;accueil
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-black border border-gray-200 rounded-full font-bold grotesk transition-all hover:border-gray-400 hover:scale-[1.02] active:scale-95"
          >
            Nous contacter
          </Link>
        </div>
      </div>
    </div>
  )
}
