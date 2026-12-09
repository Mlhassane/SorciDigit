"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Mail,
  MessageCircle,
  Moon,
  PenLine,
  Sun,
  X,
} from "lucide-react";

import { TZ_COUNTRY } from "@/lib/timezone-country";
import GlassFolder, { type FolderFile } from "@/components/home/glasscard";

/* ================================================================ */
/* CONFIGURATION                                                     */
/* ================================================================ */

export type GalleryImage = { src: string; alt: string };

const FALLBACK_IMAGES: GalleryImage[] = [
  { src: "/projets/ecommerce.jpg", alt: "Projet e-commerce" },
  { src: "/projets/reservation.jpg", alt: "Projet de réservation" },
  { src: "/projets/pro.jpg", alt: "Projet vitrine" },
  { src: "/projets/pro2.jpg", alt: "Projet digital" },
  { src: "/projets/pro3.jpg", alt: "Projet de marque" },
];

const TAGLINE =
  "Branding, Sites web, Apps, Logiciels, Cybersécurité et IA. Tout ce dont une marque a besoin, Conçu avec exigence. Réalisé avec excellence.";

const PROMPTS = [
  "un logo qui marque les esprits...",
  "un site qui convertit...",
  "une app pour mes clients...",
  "protéger mon entreprise...",
  "automatiser avec l'ia...",
];

const SERVICES = [
  { label: "branding", slug: "branding" },
  { label: "sites web", slug: "site-web" },
  { label: "applications", slug: "application" },
  { label: "logiciels", slug: "logiciel" },
  { label: "cybersécurité", slug: "cybersecurite" },
  { label: "ia", slug: "ia" },
];

const CONTACT_EMAIL = "contact@sorcidigit.com";
const WHATSAPP = "https://wa.me/22777042181";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ================================================================ */
/* TYPING PLACEHOLDER                                                */
/* ================================================================ */

function TypePlaceholder() {
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const full = PROMPTS[index];
    let timer: ReturnType<typeof setTimeout>;

    if (!deleting && count < full.length) {
      timer = setTimeout(() => setCount(count + 1), 45);
    } else if (!deleting) {
      timer = setTimeout(() => setDeleting(true), 1500);
    } else if (count > 0) {
      timer = setTimeout(() => setCount(count - 1), 18);
    } else {
      setDeleting(false);
      setIndex((index + 1) % PROMPTS.length);
    }

    return () => clearTimeout(timer);
  }, [index, count, deleting]);

  return (
    <span className="truncate text-left text-[color:var(--sd-faint)]">
      {PROMPTS[index].slice(0, count)}
      <span className="ml-px inline-block h-3.5 w-px translate-y-0.5 animate-pulse bg-[color:var(--sd-faint)]" />
    </span>
  );
}

/* ================================================================ */
/* WORK OVERLAY                                                      */
/* ================================================================ */

function WorkOverlay({
  images,
  onClose,
}: {
  images: GalleryImage[];
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const goTo = (index: number) => {
    const track = trackRef.current;
    const clamped = Math.max(0, Math.min(images.length - 1, index));
    if (!track) return;

    const target = track.children[clamped] as HTMLElement | undefined;
    if (!target) return;

    track.scrollTo({
      left: target.offsetLeft - (track.clientWidth - target.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let min = Infinity;

    Array.from(track.children).forEach((child, index) => {
      const el = child as HTMLElement;
      const distance = Math.abs(center - (el.offsetLeft + el.clientWidth / 2));
      if (distance < min) {
        min = distance;
        closest = index;
      }
    });

    setActive(closest);
  };

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") goTo(active + 1);
      if (event.key === "ArrowLeft") goTo(active - 1);
    };

    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [active, onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      role="dialog"
      aria-modal="true"
      aria-label="Réalisations"
      className="fixed inset-0 z-[100] flex flex-col bg-[color:var(--sd-bg)] text-[color:var(--sd-fg)]"
    >
      {/* HEADER */}

      <div className="flex items-center justify-between px-5 pt-6 sm:px-12 sm:pt-8">
        <span className="text-[11px] tracking-tight text-[color:var(--sd-faint)]">
          sorci digit® — selected work
        </span>

        <span className="text-[11px] tabular-nums tracking-tight text-[color:var(--sd-faint)]">
          {String(active + 1).padStart(2, "0")} /{" "}
          {String(images.length).padStart(2, "0")}
        </span>
      </div>

      {/* CAROUSEL */}

      <div className="relative flex flex-1 items-center">
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Image précédente"
          className="absolute left-2 z-20 flex size-10 items-center justify-center rounded-full text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)] disabled:opacity-20 sm:left-8"
        >
          <ChevronLeft size={22} />
        </button>

        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex w-full snap-x snap-mandatory items-center gap-5 overflow-x-auto px-[8%] py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, index) => (
            <motion.figure
              key={`${image.src}-${index}`}
              animate={{
                opacity: active === index ? 1 : 0.4,
                scale: active === index ? 1 : 0.94,
                filter: active === index ? "blur(0px)" : "blur(3px)",
              }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex w-[84%] max-w-[920px] shrink-0 snap-center flex-col items-center gap-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={image.alt}
                draggable={false}
                className="max-h-[66vh] w-auto max-w-full rounded-[18px] border border-[color:var(--sd-line)] object-contain shadow-[0_24px_80px_rgba(0,0,0,0.18)]"
              />
              <figcaption className="text-[11px] tracking-tight text-[color:var(--sd-faint)]">
                {image.alt}
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <button
          type="button"
          onClick={() => goTo(active + 1)}
          disabled={active === images.length - 1}
          aria-label="Image suivante"
          className="absolute right-2 z-20 flex size-10 items-center justify-center rounded-full text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)] disabled:opacity-20 sm:right-8"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* CLOSE — BOTTOM CENTER */}

      <div className="flex justify-center pb-7">
        <motion.button
          type="button"
          onClick={onClose}
          aria-label="Fermer les réalisations"
          whileHover={reduce ? undefined : { scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="flex items-center gap-2 rounded-full border border-[color:var(--sd-line)] bg-[color:var(--sd-surface)] px-4 py-2.5 text-[12px] tracking-tight text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface-strong)] hover:text-[color:var(--sd-fg)]"
        >
          <X size={14} />
          fermer
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ================================================================ */
/* MINIMAL HOME                                                      */
/* ================================================================ */

export default function Hero({ images }: { images?: GalleryImage[] }) {
  const reduce = useReducedMotion();

  const gallery = useMemo(() => {
    const list = (images ?? []).filter((image) => image.src);
    const seen = new Set<string>();
    const merged: GalleryImage[] = [];

    for (const image of [...list, ...FALLBACK_IMAGES]) {
      if (seen.has(image.src)) continue;
      seen.add(image.src);
      merged.push(image);
    }

    return merged;
  }, [images]);

  const [open, setOpen] = useState(false);
  const [workOpen, setWorkOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [night, setNight] = useState(false);
  const [localTime, setLocalTime] = useState("");
  const [localPlace, setLocalPlace] = useState("");
  const [agencyTime, setAgencyTime] = useState("");

  const contactRef = useRef<HTMLDivElement>(null);

  /* NIGHT MODE */

  useEffect(() => {
    try {
      setNight(localStorage.getItem("sorcidigit:night") === "1");
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (night) root.classList.add("dark");
    else root.classList.remove("dark");

    return () => root.classList.remove("dark");
  }, [night]);

  const toggleNight = () => {
    setNight((value) => {
      const next = !value;
      try {
        localStorage.setItem("sorcidigit:night", next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  /* VISITOR TIME + COUNTRY — heure et pays du visiteur */

  useEffect(() => {
    const AGENCY_TZ = "Africa/Niamey";

    const format = (timeZone?: string) =>
      new Intl.DateTimeFormat("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
        ...(timeZone ? { timeZone } : {}),
      }).format(new Date());

    const countryName = (timeZone: string) => {
      const code = TZ_COUNTRY[timeZone];

      if (code) {
        try {
          const name = new Intl.DisplayNames(["fr"], { type: "region" }).of(
            code
          );
          if (name) return name;
        } catch {
          /* ignore */
        }
      }

      return timeZone.split("/").pop()?.replace(/_/g, " ") ?? timeZone;
    };

    const update = () => {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      setLocalTime(format());
      setLocalPlace(countryName(timeZone).toLowerCase());
      setAgencyTime(format(AGENCY_TZ));
    };

    update();
    const id = setInterval(update, 15000);

    return () => clearInterval(id);
  }, []);

  /* ESCAPE + OUTSIDE CLICK */

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setContactOpen(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!contactRef.current?.contains(event.target as Node)) {
        setContactOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  const themeVars = {
    "--sd-bg": night ? "#0a0a0b" : "#ffffff",
    "--sd-fg": night ? "rgba(255,255,255,0.82)" : "rgba(0,0,0,0.72)",
    "--sd-muted": night ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.48)",
    "--sd-faint": night ? "rgba(255,255,255,0.34)" : "rgba(0,0,0,0.32)",
    "--sd-surface": night ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.045)",
    "--sd-surface-strong": night
      ? "rgba(255,255,255,0.12)"
      : "rgba(0,0,0,0.075)",
    "--sd-line": night ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.07)",
  } as React.CSSProperties;

  const words = TAGLINE.split(" ");

  return (
    <section
      style={themeVars}
      className="relative flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden overscroll-none bg-[color:var(--sd-bg)] px-5 pb-40 pt-24 text-[color:var(--sd-fg)] transition-colors duration-500 selection:bg-black/10 md:pb-[30vh]"
    >
      {/* SOFT AMBIENCE */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          background:
            "radial-gradient(60% 45% at 50% 42%, rgba(120,140,255,0.10), transparent 70%), radial-gradient(40% 30% at 70% 70%, rgba(255,150,180,0.08), transparent 70%)",
        }}
      />

      {/* MASCOT — PEEKING FROM THE BOTTOM */}

      <motion.div
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, y: 70 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
        className="pointer-events-none absolute bottom-0 left-1/2 z-0 w-[min(82vw,560px)] -translate-x-1/2 select-none"
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -7, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          <div
            className="absolute inset-x-8 bottom-2 h-48 rounded-full blur-3xl"
            style={{
              background:
                "radial-gradient(closest-side, rgba(165,185,255,0.42), rgba(255,190,215,0.22), transparent)",
            }}
          />
          <Image
            src="/cat.png"
            alt=""
            width={1675}
            height={939}
            priority
            draggable={false}
            className="relative w-full object-contain drop-shadow-[0_26px_55px_rgba(25,25,55,0.16)]"
          />
        </motion.div>
      </motion.div>

      {/* CENTER */}

      <div className="relative z-10 flex max-w-[340px] flex-col items-center text-center">
        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 6, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.15 }}
          className="text-[16px] leading-normal tracking-[-0.02em] text-[color:var(--sd-fg)]"
        >
          Sorci Digit
        </motion.h1>

        <p className="mt-2 text-[13.5px] leading-[1.4] tracking-[-0.01em] text-[color:var(--sd-muted)]">
          {words.map((word, index) => (
            <motion.span
              key={`${word}-${index}`}
              initial={
                reduce ? false : { opacity: 0, filter: "blur(5px)" }
              }
              animate={{ opacity: 1, filter: "blur(0px)" }}
              transition={{
                duration: 0.55,
                delay: 0.45 + index * 0.035,
              }}
              className="inline-block whitespace-pre"
            >
              {word + " "}
            </motion.span>
          ))}
        </p>

        {/* ORB / ASSISTANT */}

        <div className="mt-7 flex min-h-[188px] w-[min(92vw,26rem)] flex-col items-center justify-start">
          <AnimatePresence mode="wait" initial={false}>
            {!open ? (
              <motion.div
                key="orb"
                initial={reduce ? false : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.3 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="flex flex-col items-center"
              >
                <motion.button
                  type="button"
                  onClick={() => setOpen(true)}
                  aria-label="Parler à Sorci Digit"
                  whileHover={reduce ? undefined : { scale: 1.15 }}
                  whileTap={{ scale: 0.92 }}
                  className="group relative flex size-12 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black/30"
                >
                  {/* HALO */}

                  <motion.span
                    aria-hidden="true"
                    animate={
                      reduce
                        ? undefined
                        : {
                            scale: [1, 1.22, 1],
                            opacity: [0.5, 0.85, 0.5],
                          }
                    }
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="absolute size-9 rounded-full blur-[8px]"
                    style={{
                      background:
                        "radial-gradient(circle, rgba(150,170,255,0.6), rgba(255,170,210,0.4) 55%, transparent 76%)",
                    }}
                  />

                  {/* FLUID CORE */}

                  <span
                    aria-hidden="true"
                    className="absolute size-[30px] overflow-hidden rounded-full"
                    style={{ filter: "blur(0.6px) saturate(1.25)" }}
                  >
                    <motion.span
                      animate={reduce ? undefined : { rotate: 360 }}
                      transition={{
                        duration: 18,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute -inset-2"
                      style={{
                        background:
                          "conic-gradient(from 0deg, #8fb4ff, #c9a7ff, #ffb1c9, #a5ecff, #8fb4ff)",
                      }}
                    />

                    <motion.span
                      animate={reduce ? undefined : { rotate: -360 }}
                      transition={{
                        duration: 26,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute -inset-2 opacity-80 mix-blend-soft-light"
                      style={{
                        background:
                          "conic-gradient(from 120deg, transparent, #ffffff, transparent 40%, #ffd6e7 55%, transparent 70%)",
                      }}
                    />

                    <span
                      className="absolute inset-0 rounded-full"
                      style={{
                        background:
                          "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.96), rgba(255,255,255,0) 56%)",
                      }}
                    />

                    <span
                      className="absolute inset-0 rounded-full"
                      style={{
                        boxShadow: "inset 0 -2px 6px rgba(90,80,180,0.28)",
                      }}
                    />
                  </span>
                </motion.button>

                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.6, duration: 1 }}
                  className="mt-5 text-[11px] tracking-tight text-[color:var(--sd-faint)]"
                >
                  touchez l'orb, dites-nous ce que vous avez en tête
                </motion.span>
              </motion.div>
            ) : (
              <motion.div
                key="panel"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.55 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.4, ease: EASE }}
                className="w-full origin-top"
              >
                <div className="flex items-center gap-3 rounded-full border border-[color:var(--sd-line)] bg-[color:var(--sd-bg)] px-4 py-3 shadow-[0_2px_28px_rgba(0,0,0,0.08)]">
                  <span
                    aria-hidden="true"
                    className="size-5 shrink-0 rounded-full blur-[1px]"
                    style={{
                      background:
                        "conic-gradient(from 0deg, #a9c2ff, #e2c8ff, #ffc4d5, #b6ecff, #a9c2ff)",
                    }}
                  />

                  <div className="min-w-0 flex-1 text-[14px] tracking-tight">
                    <TypePlaceholder />
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Fermer l'assistant"
                    className="flex size-7 shrink-0 items-center justify-center rounded-full text-[color:var(--sd-faint)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)]"
                  >
                    <X size={15} />
                  </button>
                </div>

                <ul className="mt-4 flex flex-wrap justify-center gap-2">
                  {SERVICES.map((service, index) => (
                    <motion.li
                      key={service.slug}
                      initial={
                        reduce ? false : { opacity: 0, y: 8, scale: 0.94 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.35,
                        ease: EASE,
                        delay: 0.1 + index * 0.05,
                      }}
                    >
                      <Link
                        href={`/get-started?service=${service.slug}`}
                        className="group inline-flex items-center gap-1 rounded-full bg-[color:var(--sd-surface)] px-3.5 py-2 text-[13px] tracking-tight text-[color:var(--sd-fg)] transition-colors duration-300 hover:bg-black hover:text-white"
                      >
                        {service.label}
                        <ArrowUpRight className="size-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* WORK — BOTTOM LEFT */}

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 1.1 }}
        className="absolute bottom-6 left-4 z-20 sm:bottom-[34px] sm:left-[49px]"
      >
        <GlassFolder
          label="Réalisations"
          art="dusk"
          tone={night ? "dark" : "light"}
          width={80}
          files={gallery.slice(0, 8).map<FolderFile>((image) => ({
            name: image.alt,
            image: image.src,
          }))}
          action="none"
          appear={!reduce}
          onFileSelect={() => setWorkOpen(true)}
        />
      </motion.div>

      {/* CONTACT — BOTTOM RIGHT */}

      <motion.div
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE, delay: 1.2 }}
        className="absolute bottom-5 right-4 z-30 sm:bottom-9 sm:right-[50px]"
        ref={contactRef}
      >
        <motion.div
          animate={{
            width: contactOpen ? 200 : 69,
            height: contactOpen ? 176 : 29,
          }}
          transition={
            reduce
              ? { duration: 0.15 }
              : { type: "spring", stiffness: 360, damping: 30, mass: 0.9 }
          }
          style={{ transformOrigin: "100% 100%" }}
          className={`relative overflow-hidden rounded-[15px] border transition-colors duration-300 ${
            contactOpen
              ? "border-[color:var(--sd-line)] bg-[color:var(--sd-bg)] shadow-[0_18px_50px_rgba(0,0,0,0.18)]"
              : "border-transparent bg-[color:var(--sd-surface)] hover:bg-[color:var(--sd-surface-strong)]"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            {contactOpen ? (
              <motion.div
                key="menu"
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  filter: "blur(4px)",
                  transition: { duration: 0.12 },
                }}
                transition={{ duration: 0.22, delay: 0.08 }}
                className="absolute inset-0 p-1.5"
                role="menu"
                aria-label="Contact"
              >
                <Link
                  href="/get-started"
                  role="menuitem"
                  onClick={() => setContactOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[13px] tracking-tight text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)]"
                >
                  <PenLine size={15} />
                  écrire
                </Link>

                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  role="menuitem"
                  onClick={() => setContactOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[13px] tracking-tight text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)]"
                >
                  <Mail size={15} />
                  mail
                </a>

                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setContactOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[13px] tracking-tight text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)]"
                >
                  <MessageCircle size={15} />
                  whatsapp
                </a>

                <div className="my-1 h-px bg-[color:var(--sd-line)]" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    toggleNight();
                    setContactOpen(false);
                  }}
                  aria-pressed={night}
                  className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-[13px] tracking-tight text-[color:var(--sd-muted)] transition-colors hover:bg-[color:var(--sd-surface)] hover:text-[color:var(--sd-fg)]"
                >
                  {night ? <Sun size={15} /> : <Moon size={15} />}
                  {night ? "mode jour" : "mode nuit"}
                </button>
              </motion.div>
            ) : (
              <motion.button
                key="pill"
                type="button"
                onClick={() => setContactOpen(true)}
                aria-haspopup="menu"
                aria-expanded={false}
                aria-label="Contact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="absolute inset-0 flex items-center justify-center text-[11px] font-medium tracking-[-0.04em] text-[color:var(--sd-fg)]"
              >
                contact
              </motion.button>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* AVAILABILITY — BOTTOM CENTER */}

      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.6 }}
        className="absolute left-1/2 top-8 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full bg-[color:var(--sd-surface)] px-3 py-1.5 text-[11px] tracking-tight text-[color:var(--sd-muted)] backdrop-blur-sm md:flex"
        title="Votre heure et votre pays"
      >
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
        </span>
        Disponible{localPlace ? ` · ${localPlace}` : ""}
        {localTime ? ` · ${localTime}` : ""}
        {agencyTime && agencyTime !== localTime
          ? ` · niamey ${agencyTime}`
          : ""}
      </motion.div>

      {/* WORK OVERLAY */}

      <AnimatePresence>
        {workOpen && (
          <WorkOverlay
            images={gallery}
            onClose={() => setWorkOpen(false)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
