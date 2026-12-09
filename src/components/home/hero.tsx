
"use client";

import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  ArrowUpRight,
  Instagram,
  Linkedin,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

/* ================================================================ */
/* CONFIGURATION                                                     */
/* ================================================================ */

const BRAND = "Sorci Digit";

const TAGLINE =
  "branding, websites, apps, software, cybersecurity and ai. everything a brand needs, done well.";

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/", Icon: Instagram },
  { label: "LinkedIn", href: "https://linkedin.com/", Icon: Linkedin },
];

const SERVICES = [
  { label: "Branding", slug: "branding" },
  { label: "Websites", slug: "site-web" },
  { label: "Applications", slug: "application" },
  { label: "Software", slug: "logiciel" },
  { label: "Cybersecurity", slug: "cybersecurite" },
  { label: "AI", slug: "ia" },
];

const PROMPTS = [
  "A logo that makes a statement...",
  "A website that converts...",
  "A mobile app for my customers...",
  "Protect my business from cyber threats...",
  "Automate my business with AI...",
];

const PROJECTS = [
  {
    name: "Neural Infrastructure",
    subtitle: "Abyssal Intelligence",
    category: "AI & Technology",
    year: "2026",
    image: "/projects/project-01.jpg",
    description:
      "We design adaptive AI infrastructures capable of operating in complex environments.",
    href: "/portfolio/neural-infrastructure",
  },
  {
    name: "Digital Identity",
    subtitle: "A new visual language",
    category: "Branding & Identity",
    year: "2026",
    image: "/projects/project-02.jpg",
    description:
      "A distinctive identity built to create meaningful connections.",
    href: "/portfolio/digital-identity",
  },
  {
    name: "Beyond Commerce",
    subtitle: "Commerce reimagined",
    category: "Web Design & Development",
    year: "2026",
    image: "/projects/project-03.jpg",
    description:
      "A digital experience designed to transform the way people shop.",
    href: "/portfolio/beyond-commerce",
  },
  {
    name: "Connected Future",
    subtitle: "Technology for everyone",
    category: "Application & Software",
    year: "2026",
    image: "/projects/project-04.jpg",
    description:
      "Building intuitive products that make technology more accessible.",
    href: "/portfolio/connected-future",
  },
  {
    name: "Secure Systems",
    subtitle: "Security by design",
    category: "Cybersecurity",
    year: "2026",
    image: "/projects/project-05.jpg",
    description:
      "Protecting digital experiences through intelligent security.",
    href: "/portfolio/secure-systems",
  },
];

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
    <span className="truncate text-left text-neutral-400">
      {PROMPTS[index].slice(0, count)}
      <span className="ml-px inline-block h-4 w-px translate-y-0.5 animate-pulse bg-neutral-400" />
    </span>
  );
}

/* ================================================================ */
/* PROJECT SHOWCASE                                                  */
/* ================================================================ */

function ProjectShowcase({
  onClose,
}: {
  onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const scrollToProject = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const target = track.children[index] as HTMLElement;
    if (!target) return;

    track.scrollTo({
      left:
        target.offsetLeft -
        (track.clientWidth - target.clientWidth) / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  /* Detect active project */

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track) return;

    const center = track.scrollLeft + track.clientWidth / 2;

    let closest = 0;
    let minDistance = Infinity;

    Array.from(track.children).forEach((child, index) => {
      const card = child as HTMLElement;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const distance = Math.abs(center - cardCenter);

      if (distance < minDistance) {
        minDistance = distance;
        closest = index;
      }
    });

    setActive(closest);
  };

  /* Center first project */

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const first = track.children[0] as HTMLElement;

    if (first) {
      track.scrollLeft =
        first.offsetLeft -
        (track.clientWidth - first.clientWidth) / 2;
    }
  }, []);

  /* Keyboard navigation */

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToProject(Math.min(active + 1, PROJECTS.length - 1));
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToProject(Math.max(active - 1, 0));
      }
    };

    window.addEventListener("keydown", handleKey);

    return () => window.removeEventListener("keydown", handleKey);
  }, [active]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-white"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {/* BACKGROUND BLUR */}

      <AnimatePresence mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: `url("${PROJECTS[active].image}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(80px)",
            opacity: 0.22,
            transform: "scale(1.2)",
          }}
        />
      </AnimatePresence>

      {/* WHITE OVERLAY */}

      <div className="pointer-events-none absolute inset-0 bg-white/65" />

      {/* HEADER */}

      <div className="absolute left-0 right-0 top-0 z-50 flex items-center justify-between px-6 py-6 sm:px-12">
        <span className="text-xs font-semibold tracking-tight text-neutral-800">
          SORCI DIGIT®
        </span>

        <span className="hidden text-[10px] uppercase tracking-[0.2em] text-neutral-400 sm:block">
          Selected work · 2026
        </span>
      </div>

      {/* CAROUSEL */}

      <div className="relative z-10 w-full">

        {/* PREVIOUS */}

        <button
          type="button"
          onClick={() =>
            scrollToProject(Math.max(0, active - 1))
          }
          disabled={active === 0}
          aria-label="Previous project"
          className="absolute left-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 transition-all hover:bg-white/80 hover:text-black disabled:opacity-30 sm:left-8 sm:h-12 sm:w-12"
        >
          <ChevronLeft size={23} />
        </button>

        {/* HORIZONTAL TRACK */}

        <div
          ref={trackRef}
          onScroll={handleScroll}
          onWheel={(event) => {
            const track = trackRef.current;
            if (!track) return;

            if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
              track.scrollLeft += event.deltaY;
            }
          }}
          className="flex w-full items-center gap-5 overflow-x-auto overscroll-x-contain px-[9%] py-12 snap-x snap-mandatory"
          style={{
            scrollbarWidth: "none",
            WebkitOverflowScrolling: "touch",
          }}
        >
          {PROJECTS.map((project, index) => {
            const isActive = active === index;

            return (
              <motion.article
                key={project.name}
                animate={{
                  scale: isActive ? 1 : 0.84,
                  filter: isActive ? "blur(0px)" : "blur(5px)",
                  opacity: isActive ? 1 : 0.48,
                }}
                transition={{
                  duration: 0.65,
                  ease: EASE,
                }}
                onClick={() => {
                  if (!isActive) scrollToProject(index);
                }}
                className="relative aspect-[16/10] w-[82%] max-w-[900px] shrink-0 snap-center cursor-pointer overflow-hidden rounded-[24px] bg-neutral-900 shadow-[0_25px_70px_rgba(0,0,0,0.14)] sm:rounded-[32px]"
              >
                {/* IMAGE */}

                <Image
                  src={project.image}
                  alt={project.name}
                  fill
                  priority={index === 0}
                  sizes="(max-width: 768px) 82vw, 900px"
                  className="object-cover"
                />

                {/* DARK OVERLAY */}

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/25" />

                {/* PROJECT TOP BAR */}

                <div className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-6 py-6 text-white sm:px-10 sm:py-8">
                  <span className="text-xs font-semibold tracking-tight">
                    SORCI DIGIT®
                  </span>

                  <span className="text-[10px] uppercase tracking-[0.18em] text-white/70">
                    {String(index + 1).padStart(2, "0")} /{" "}
                    {String(PROJECTS.length).padStart(2, "0")}
                  </span>
                </div>

                {/* PROJECT DETAILS */}

                <div className="absolute bottom-0 left-0 right-0 z-10 p-6 text-white sm:p-10">
                  <div className="flex flex-wrap items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-white/65">
                    <span>{project.category}</span>
                    <span>·</span>
                    <span>{project.year}</span>
                  </div>

                  <div className="mt-4 flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="text-2xl font-medium tracking-[-0.055em] sm:text-5xl">
                        {project.name}
                      </h2>

                      <p className="mt-2 text-sm text-white/85 sm:text-lg">
                        {project.subtitle}
                      </p>

                      <p className="mt-2 max-w-md text-xs text-white/65 sm:text-sm">
                        {project.description}
                      </p>
                    </div>

                    <Link
                      href={project.href}
                      onClick={onClose}
                      aria-label={`Explore ${project.name}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-110 sm:h-12 sm:w-12"
                    >
                      <ArrowUpRight size={21} />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* NEXT */}

        <button
          type="button"
          onClick={() =>
            scrollToProject(Math.min(active + 1, PROJECTS.length - 1))
          }
          disabled={active === PROJECTS.length - 1}
          aria-label="Next project"
          className="absolute right-3 top-1/2 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 transition-all hover:bg-white/80 hover:text-black disabled:opacity-30 sm:right-8 sm:h-12 sm:w-12"
        >
          <ChevronRight size={23} />
        </button>
      </div>

      {/* PAGINATION */}

     
      {/* FOOTER */}

     

      {/* CLOSE BUTTON — BOTTOM CENTER */}

      <motion.button
        type="button"
        onClick={onClose}
        aria-label="Close portfolio"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        transition={{ duration: 0.3 }}
        className="absolute bottom-7 left-1/2 z-[60] flex h-11 w-11 -translate-x-1/2 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 shadow-sm transition-colors hover:bg-neutral-200"
      >
        <X size={17} strokeWidth={2} />
      </motion.button>
    </motion.div>
  );
}

/* ================================================================ */
/* HERO MINIMAL                                                      */
/* ================================================================ */

export default function HeroMinimal() {
  const reduce = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [time, setTime] = useState("");

  /* CURSOR GLOW */

  const gx = useMotionValue(0);
  const gy = useMotionValue(0);

  const sgx = useSpring(gx, {
    stiffness: 40,
    damping: 18,
  });

  const sgy = useSpring(gy, {
    stiffness: 40,
    damping: 18,
  });

  const glow = useMotionTemplate`
    radial-gradient(
      420px circle at ${sgx}px ${sgy}px,
      rgba(167,139,250,0.16),
      rgba(253,164,175,0.10) 45%,
      transparent 70%
    )
  `;

  /* CHAT 3D */

  const rotateXValue = useMotionValue(0);
  const rotateYValue = useMotionValue(0);

  const rotateX = useSpring(rotateXValue, {
    stiffness: 45,
    damping: 18,
  });

  const rotateY = useSpring(rotateYValue, {
    stiffness: 45,
    damping: 18,
  });

  /* ORB MOVEMENT */

  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const x = useSpring(mx, {
    stiffness: 60,
    damping: 14,
  });

  const y = useSpring(my, {
    stiffness: 60,
    damping: 14,
  });

  /* LOCAL TIME */

  useEffect(() => {
    const updateTime = () => {
      setTime(
        new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "Africa/Niamey",
        }).format(new Date())
      );
    };

    updateTime();

    const id = setInterval(updateTime, 20000);

    return () => clearInterval(id);
  }, []);

  /* ESCAPE */

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        setProjectsOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* CURSOR TRACKING */

  useEffect(() => {
    gx.set(window.innerWidth / 2);
    gy.set(window.innerHeight / 2);

    if (reduce) return;

    const onMove = (event: PointerEvent) => {
      gx.set(event.clientX);
      gy.set(event.clientY);

      const nx = (event.clientX / window.innerWidth - 0.5) * 2;
      const ny = (event.clientY / window.innerHeight - 0.5) * 2;

      mx.set(nx * 14);
      my.set(ny * 14);

      rotateYValue.set(nx * 12);
      rotateXValue.set(-ny * 8);
    };

    window.addEventListener("pointermove", onMove);

    return () => window.removeEventListener("pointermove", onMove);
  }, [gx, gy, mx, my, rotateXValue, rotateYValue, reduce]);

  /* BODY SCROLL LOCK */

  useEffect(() => {
    if (!projectsOpen) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [projectsOpen]);

  const words = TAGLINE.split(" ");

  return (
    <section className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-white text-neutral-900">

      {/* CURSOR GLOW */}

      {!reduce && (
        <motion.div
          aria-hidden="true"
          style={{ background: glow }}
          className="pointer-events-none absolute inset-0 z-0"
        />
      )}

      {/* CHAT 3D */}

      <motion.div
        className="pointer-events-none absolute bottom-[-8%] left-1/2 z-[1] -translate-x-1/2 select-none"
        style={{ perspective: 1200 }}
      >
        <motion.div
          style={{
            rotateX,
            rotateY,
            transformStyle: "preserve-3d",
          }}
          className="relative"
        >
          <Image
            src="/cat.png"
            alt=""
            width={900}
            height={700}
            priority
            className="h-auto w-[min(95vw,780px)] object-contain drop-shadow-2xl"
          />
        </motion.div>
      </motion.div>

      {/* CENTER CONTENT */}

      <div className="relative z-10 flex max-w-md flex-col items-center px-6 text-center">

        <motion.h1
          initial={{
            opacity: 0,
            filter: "blur(8px)",
            y: 8,
          }}
          animate={{
            opacity: 1,
            filter: "blur(0px)",
            y: 0,
          }}
          transition={{
            duration: 0.9,
            ease: EASE,
            delay: 0.3,
          }}
          className="text-[22px] font-medium tracking-[-0.05em] text-neutral-800"
        >
          {BRAND}
        </motion.h1>

        <p className="mt-2 text-[17px] leading-[1.35] tracking-[-0.045em] text-neutral-400">
          {words.map((word, index) => (
            <motion.span
              key={index}
              initial={{
                opacity: 0,
                filter: "blur(6px)",
              }}
              animate={{
                opacity: 1,
                filter: "blur(0px)",
              }}
              transition={{
                duration: 0.6,
                delay: 0.55 + index * 0.045,
              }}
              className="inline-block whitespace-pre"
            >
              {word + " "}
            </motion.span>
          ))}
        </p>

        {/* ORB / ASSISTANT */}

        <div className="mt-8 flex h-44 w-[min(92vw,26rem)] flex-col items-center">
          <AnimatePresence mode="wait" initial={false}>
            {!open ? (
              <motion.div
                key="orb"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.4 }}
                transition={{ duration: 0.9, ease: EASE }}
                className="flex flex-col items-center"
              >
                <motion.div style={{ x, y }}>
                  <motion.button
                    type="button"
                    onClick={() => setOpen(true)}
                    aria-label="Talk to Sorci Digit"
                    animate={
                      reduce ? undefined : { scale: [1, 1.1, 1] }
                    }
                    transition={{
                      duration: 4.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    whileHover={{ scale: 1.25 }}
                    whileTap={{ scale: 0.9 }}
                    className="relative block h-14 w-14 cursor-pointer rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={reduce ? undefined : { rotate: 360 }}
                      transition={{
                        duration: 14,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="absolute inset-0 rounded-full blur-[5px]"
                      style={{
                        background:
                          "conic-gradient(from 0deg, #a78bfa, #f0abfc, #fda4af, #93c5fd, #a78bfa)",
                      }}
                    />

                    <span className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_30%_28%,rgba(255,255,255,0.95),transparent_55%)] blur-[3px]" />
                  </motion.button>
                </motion.div>

                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 3.2, duration: 1 }}
                  className="mt-5 text-xs tracking-tight text-neutral-400"
                >
                  Touch the orb, tell us what you have in mind
                </motion.span>
              </motion.div>
            ) : (
              <motion.div
                key="panel"
                initial={{
                  opacity: 0,
                  scale: 0.5,
                  borderRadius: 999,
                }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                transition={{ duration: 0.45, ease: EASE }}
                className="w-full origin-top"
              >
                <div className="flex items-center gap-3 rounded-full bg-white px-4 py-3 shadow-[0_2px_24px_rgba(0,0,0,0.08)] ring-1 ring-black/5">
                  <span
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 rounded-full blur-[1px]"
                    style={{
                      background:
                        "conic-gradient(from 0deg, #a78bfa, #f0abfc, #fda4af, #93c5fd, #a78bfa)",
                    }}
                  />

                  <div className="min-w-0 flex-1 text-[15px] tracking-tight">
                    <TypePlaceholder />
                  </div>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close assistant"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-black"
                  >
                    <X size={16} />
                  </button>
                </div>

                <ul className="mt-4 flex flex-wrap justify-center gap-2">
                  {SERVICES.map((service, index) => (
                    <motion.li
                      key={service.slug}
                      initial={{ opacity: 0, y: 10, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.4,
                        ease: EASE,
                        delay: 0.15 + index * 0.06,
                      }}
                    >
                      <Link
                        href={`/get-started?service=${service.slug}`}
                        className="group inline-flex items-center gap-1 rounded-full bg-neutral-100 px-3.5 py-2 text-sm tracking-tight text-neutral-700 transition-colors duration-300 hover:bg-black hover:text-white"
                      >
                        {service.label}

                        <ArrowUpRight className="h-3.5 w-3.5 -translate-x-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100" />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* FLOATING PROJECT BUTTON */}

      <motion.button
        type="button"
        onClick={() => setProjectsOpen(true)}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 1.5 }}
        aria-label="Explore selected projects"
        className="group absolute bottom-8 left-8 z-20 sm:bottom-12 sm:left-20"
      >
        <div className="relative h-[76px] w-[112px] transition-transform duration-500 group-hover:scale-110">
          <div className="absolute inset-1 rotate-[-12deg] rounded-[15px] bg-neutral-800 shadow-lg" />

          <div className="absolute inset-0 rotate-[9deg] rounded-[15px] border border-white bg-gradient-to-br from-sky-300 via-indigo-200 to-cyan-100 shadow-lg" />

          <div className="absolute inset-1 rounded-[14px] border border-white/80 bg-gradient-to-br from-cyan-300 via-sky-200 to-indigo-300 p-2 shadow-xl">
            <div className="h-full w-full rounded-[8px] bg-white/90 p-2 backdrop-blur-sm">
              <div className="mb-2 flex gap-1">
                <span className="h-1 w-1 rounded-full bg-rose-400" />
                <span className="h-1 w-1 rounded-full bg-amber-400" />
                <span className="h-1 w-1 rounded-full bg-emerald-400" />
              </div>

              <div className="space-y-1.5">
                <div className="h-1 w-3/4 rounded bg-neutral-300" />
                <div className="h-1 w-1/2 rounded bg-neutral-200" />
                <div className="h-1 w-2/3 rounded bg-neutral-200" />
              </div>
            </div>
          </div>
        </div>
      </motion.button>

      {/* CONTACT */}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE, delay: 1.6 }}
        className="absolute bottom-8 right-6 z-20 sm:bottom-12 sm:right-16"
      >
        <Link
          href="/contact"
          className="inline-block rounded-full bg-neutral-100 px-5 py-3 text-[15px] tracking-tight text-neutral-800 transition-colors duration-300 hover:bg-black hover:text-white"
        >
          Contact
        </Link>
      </motion.div>

      {/* AVAILABILITY */}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2 }}
        className="absolute bottom-10 left-1/2 z-20 hidden -translate-x-1/2 items-center gap-2 text-xs tracking-tight text-neutral-400 md:flex"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>

        available · zinder, niger
        {time && ` · ${time}`}
      </motion.div>

      {/* PROJECT SHOWCASE */}

      <AnimatePresence>
        {projectsOpen && (
          <ProjectShowcase
            onClose={() => setProjectsOpen(false)}
          />
        )}
      </AnimatePresence>

    </section>
  );
}
