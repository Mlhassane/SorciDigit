"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Download, Monitor, Smartphone } from "lucide-react";

import GlassFolder, { type FolderFile } from "@/components/home/glasscard";
import {
  FadeIn,
  Kicker,
  PageHeader,
  PageShell,
  PillLink,
  Section,
} from "@/components/shared/minimal";

/* ─── Fallback data (used when the database is not yet configured) ───────── */

const mobileAppsFallback: any[] = [
  {
    id: "agrona",
    name: "Agrona",
    developer: "Sorci Digit",
    category: "Productivité",
    rating: "4.8",
    rating_count: "1.2k",
    description:
      "L'application mobile de référence pour optimiser chaque étape du cycle agricole, des semences à la vente. Gérez vos rendements ou parcelles directement avec notre intelligence artificielle.",
    icon: "🌾",
    link: "https://agrona.sorcidigit.com/download.apk",
    screenshots: [
      "https://images.unsplash.com/photo-1620916297397-a4a5402a3c6c?q=80&w=600&h=1200&fit=crop",
      "https://images.unsplash.com/photo-1605371924599-2d0365da1ae0?q=80&w=600&h=1200&fit=crop",
      "https://images.unsplash.com/photo-1512428559087-560fa5ceab42?q=80&w=600&h=1200&fit=crop",
    ],
  },
  {
    id: "healthconnect",
    name: "HealthConnect",
    developer: "Sorci Digit",
    category: "Santé et forme",
    rating: "4.9",
    rating_count: "850",
    description:
      "Plateforme de télémédecine complète. Consultez des médecins en vidéo, prenez vos rendez-vous instantanément et recevez vos ordonnances sécurisées sur votre téléphone.",
    icon: "🏥",
    link: "https://healthconnect.sorcidigit.com/download.apk",
    screenshots: [
      "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600&h=1200&fit=crop",
      "https://images.unsplash.com/photo-1581056771107-24ca5f033842?w=600&h=1200&fit=crop",
      "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=600&h=1200&fit=crop",
    ],
  },
  {
    id: "payflow",
    name: "PayFlow",
    developer: "Sorci Digit",
    category: "Finance",
    rating: "4.9",
    rating_count: "3.4k",
    description:
      "Gérez vos finances en toute simplicité. Suivez vos dépenses, transférez de l'argent instantanément et accédez à vos statistiques mensuelles dans une interface sécurisée et intuitive.",
    icon: "💸",
    link: "https://payflow.sorcidigit.com/download.apk",
    screenshots: [
      "https://images.unsplash.com/photo-1563986768494-4dee2763ff0f?q=80&w=600&h=1200&fit=crop",
      "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?q=80&w=600&h=1200&fit=crop",
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?q=80&w=600&h=1200&fit=crop",
    ],
  },
];

const webProjectsFallback: any[] = [
  {
    id: "docuflow",
    name: "DocuFlow",
    category: "Plateforme SaaS",
    description:
      "Automatisation de la gestion documentaire avec IA intégrée. Vos documents sont traités, classés et archivés en temps réel sans intervention humaine.",
    icon: "📄",
    technologies: ["Vue.js", "Python", "OCR", "AWS"],
    screenshots: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&h=800&fit=crop",
    ],
    link: "https://docuflow.sorcidigit.com",
  },
  {
    id: "ecotrack",
    name: "EcoTrack",
    category: "Tableau de bord B2B",
    description:
      "Suivi environnemental pour les entreprises industrielles. Mesurez, réduisez et compensez votre impact environnemental grâce à nos sondes IoT connectées.",
    icon: "🌱",
    technologies: ["React", "Node.js", "PostgreSQL", "IoT"],
    screenshots: [
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?q=80&w=1200&h=800&fit=crop",
    ],
    link: "https://ecotrack.sorcidigit.com",
  },
  {
    id: "startkit",
    name: "StartKit",
    category: "E-commerce & vitrine",
    description:
      "Identité digitale complète pour les marques ambitieuses : boutiques ultra-rapides, parcours d'achat optimisé et design sur mesure.",
    icon: "🚀",
    technologies: ["Next.js", "Tailwind", "Stripe", "Sanity"],
    screenshots: [
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&h=800&fit=crop",
    ],
    link: "https://startkit.sorcidigit.com",
  },
  {
    id: "smartgrenier",
    name: "SmartGrenier",
    category: "Dashboard IoT",
    description:
      "Système de stockage intelligent piloté par IA pour conserver les céréales plus longtemps et réduire la perte agricole de 60%.",
    icon: "🏭",
    technologies: ["TensorFlow", "React", "Cloud"],
    screenshots: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&h=800&fit=crop",
    ],
    link: "https://smartgrenier.sorcidigit.com",
  },
];

const isImage = (value: string) =>
  value.startsWith("http") || value.startsWith("/");

const projectFiles = (projects: any[]): FolderFile[] =>
  projects.slice(0, 8).map((project) => ({
    name: project.name,
    meta: project.category,
    image:
      (isImage(project.screenshots?.[0] || "") && project.screenshots[0]) ||
      (isImage(project.icon || "") ? project.icon : undefined),
    href: project.link || undefined,
  }));

export default function PortfolioPage({
  initialProjects = [],
}: {
  initialProjects?: any[];
}) {
  const [activeTab, setActiveTab] = useState<"mobile" | "web">("mobile");

  const mobileApps =
    initialProjects.filter((p) => p.type === "mobile").length > 0
      ? initialProjects.filter((p) => p.type === "mobile")
      : mobileAppsFallback;

  const webProjects =
    initialProjects.filter((p) => p.type === "web").length > 0
      ? initialProjects.filter((p) => p.type === "web")
      : webProjectsFallback;

  return (
    <PageShell>
      <PageHeader
        kicker="réalisations"
        title="le travail."
        intro="Des plateformes web hautes performances et des applications mobiles pensées pour l'usage réel — au Niger et au-delà."
      />

      <FadeIn>
        <div className="mb-12 flex justify-center">
          <GlassFolder
            label="Réalisations"
            meta="Projets Sorci Digit"
            art="dusk"
            tone="light"
            width={340}
            files={projectFiles([...mobileApps, ...webProjects])}
            action="none"
            appearDelay={120}
          />
        </div>
      </FadeIn>

      <FadeIn>
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-full border border-[color:var(--sd-line)] p-1">
            {[
              { key: "mobile" as const, label: "apps", Icon: Smartphone },
              { key: "web" as const, label: "web", Icon: Monitor },
            ].map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                aria-pressed={activeTab === key}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] tracking-tight transition-colors ${
                  activeTab === key
                    ? "bg-[color:var(--sd-surface-strong)] text-[color:var(--sd-fg)]"
                    : "text-[color:var(--sd-faint)] hover:text-[color:var(--sd-fg)]"
                }`}
              >
                <Icon size={12} strokeWidth={1.8} />
                {label}
              </button>
            ))}
          </div>

          <Kicker>
            {activeTab === "mobile"
              ? `${mobileApps.length} applications`
              : `${webProjects.length} plateformes`}
          </Kicker>
        </div>
      </FadeIn>

      <AnimatePresence mode="wait">
        {activeTab === "mobile" ? (
          <motion.div
            key="mobile"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            {mobileApps.map((project, index) => (
              <article
                key={project.id}
                className="rounded-[18px] border border-[color:var(--sd-line)] p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[color:var(--sd-line)] bg-[color:var(--sd-surface)] text-[20px]">
                      {isImage(project.icon) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.icon}
                          alt=""
                          className="size-full object-cover"
                        />
                      ) : (
                        <span aria-hidden="true">{project.icon}</span>
                      )}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] tracking-[-0.02em] text-[color:var(--sd-fg)]">
                        {project.name}
                      </h2>
                      <p className="mt-0.5 text-[10.5px] tracking-tight text-[color:var(--sd-faint)]">
                        {project.category}
                        {project.rating
                          ? ` · ★ ${project.rating} (${project.rating_count || "0"})`
                          : ""}
                      </p>
                    </div>
                  </div>

                  {project.link && (
                    <a
                      href={project.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      download={project.link.endsWith(".apk")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--sd-line)] px-3.5 py-2 text-[11px] tracking-tight text-[color:var(--sd-fg)] transition-colors hover:bg-[color:var(--sd-surface)]"
                    >
                      <Download size={12} />
                      télécharger
                    </a>
                  )}
                </div>

                <p className="mt-4 max-w-[62ch] text-[12.5px] leading-[1.65] text-[color:var(--sd-muted)]">
                  {project.description}
                </p>

                {(project.screenshots || []).length > 0 && (
                  <div className="mt-6 flex snap-x gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {(project.screenshots || []).map(
                      (shot: string, shotIndex: number) => (
                        <div
                          key={`${project.id}-shot-${shotIndex}`}
                          className="relative h-[250px] w-[128px] shrink-0 snap-start overflow-hidden rounded-[12px] border border-[color:var(--sd-line)] bg-[color:var(--sd-surface)]"
                        >
                          {isImage(shot) ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={shot}
                              alt={`${project.name} — écran ${shotIndex + 1}`}
                              className="size-full object-cover object-top"
                            />
                          ) : (
                            <div className="flex size-full items-center justify-center text-[28px]">
                              {project.icon}
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                )}
              </article>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="web"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid gap-6 sm:grid-cols-2"
          >
            {webProjects.map((project) => (
              <article
                key={project.id}
                className="flex flex-col overflow-hidden rounded-[18px] border border-[color:var(--sd-line)]"
              >
                {project.screenshots?.[0] && isImage(project.screenshots[0]) && (
                  <a
                    href={project.link || "#"}
                    target={project.link ? "_blank" : undefined}
                    rel={project.link ? "noopener noreferrer" : undefined}
                    className="group relative block h-[168px] overflow-hidden border-b border-[color:var(--sd-line)] bg-[color:var(--sd-surface)]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.screenshots[0]}
                      alt={`${project.name} — aperçu`}
                      className="size-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/0 opacity-0 transition-all duration-300 group-hover:bg-black/10 group-hover:opacity-100">
                      <span className="rounded-full bg-white px-3 py-1.5 text-[10.5px] tracking-tight text-black">
                        ouvrir le site
                      </span>
                    </span>
                  </a>
                )}

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-7 items-center justify-center rounded-[8px] border border-[color:var(--sd-line)] bg-[color:var(--sd-surface)] text-[13px]">
                      {isImage(project.icon) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={project.icon}
                          alt=""
                          className="size-full rounded-[7px] object-cover"
                        />
                      ) : (
                        <span aria-hidden="true">{project.icon}</span>
                      )}
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.16em] text-[color:var(--sd-faint)]">
                      {project.category}
                    </span>
                  </div>

                  <h2 className="mt-3 text-[15px] tracking-[-0.02em] text-[color:var(--sd-fg)]">
                    {project.name}
                  </h2>

                  <p className="mt-2 flex-1 text-[12.5px] leading-[1.65] text-[color:var(--sd-muted)]">
                    {project.description}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[color:var(--sd-line)] pt-4">
                    <div className="flex flex-wrap gap-1.5">
                      {(project.technologies || []).map((tag: string) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[color:var(--sd-line)] px-2 py-0.5 text-[10px] tracking-tight text-[color:var(--sd-faint)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    {project.link && (
                      <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] tracking-tight text-[color:var(--sd-fg)]"
                      >
                        découvrir
                        <ArrowUpRight size={12} />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <Section label="prochaine étape" className="mt-20">
        <FadeIn>
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="max-w-[26ch] text-[22px] leading-[1.2] tracking-[-0.03em] text-[color:var(--sd-fg)] sm:text-[26px]">
              prêt à concevoir la vôtre&nbsp;?
            </h2>

            <div className="flex flex-wrap gap-2">
              <PillLink href="/get-started" surface>
                démarrer votre projet
              </PillLink>
              <PillLink href="/services">voir les services</PillLink>
            </div>
          </div>
        </FadeIn>
      </Section>
    </PageShell>
  );
}
