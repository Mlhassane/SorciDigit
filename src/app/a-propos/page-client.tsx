
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

/* ================================================================ */
/* CONTENT                                                           */
/* ================================================================ */

const SLIDES = [
  {
    kicker: "01 — OUR STORY",
    quote: "We believe technology should make things possible.",
    author: "Our philosophy",
    side: "A different perspective.",
    description:
      "Sorci Digit was born from a simple observation: great businesses deserve digital experiences that reflect their true potential.",
  },
  {
    kicker: "02 — OUR VISION",
    quote: "The future belongs to those who build it.",
    author: "Our vision",
    side: "Think beyond limits.",
    description:
      "We imagine a world where ambitious ideas meet exceptional design, intelligent technology and meaningful execution.",
  },
  {
    kicker: "03 — OUR APPROACH",
    quote: "Less noise. More intention. Better outcomes.",
    author: "Our approach",
    side: "Built with purpose.",
    description:
      "Every detail has a reason to exist. We combine strategy, design and engineering to create digital products that matter.",
  },
  {
    kicker: "04 — OUR MISSION",
    quote: "We don't just build digital. We build what comes next.",
    author: "Our mission",
    side: "Made for what's next.",
    description:
      "From branding to AI, we help ambitious businesses turn complex challenges into opportunities for growth.",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ================================================================ */
/* PARTICLE PORTRAIT                                                  */
/* ================================================================ */

function ParticlePortrait() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const SIZE = 420;
    const offscreen = document.createElement("canvas");

    offscreen.width = SIZE;
    offscreen.height = SIZE;

    const source = offscreen.getContext("2d");
    if (!source) return;

    /* DRAW ABSTRACT HUMAN PORTRAIT */

    source.clearRect(0, 0, SIZE, SIZE);

    // Neck
    source.fillStyle = "#000";
    source.fillRect(175, 290, 75, 85);

    // Shoulders
    source.beginPath();
    source.ellipse(210, 395, 145, 65, 0, Math.PI, Math.PI * 2);
    source.fill();

    // Face silhouette
    source.beginPath();
    source.moveTo(115, 130);
    source.bezierCurveTo(112, 65, 160, 30, 210, 30);
    source.bezierCurveTo(275, 30, 310, 85, 305, 160);
    source.bezierCurveTo(305, 245, 270, 315, 210, 325);
    source.bezierCurveTo(150, 315, 115, 245, 115, 130);
    source.fill();

    // Hair silhouette
    source.beginPath();
    source.moveTo(112, 145);
    source.bezierCurveTo(95, 65, 150, 10, 220, 18);
    source.bezierCurveTo(300, 20, 330, 90, 305, 155);
    source.bezierCurveTo(285, 110, 270, 95, 245, 75);
    source.bezierCurveTo(205, 110, 155, 125, 112, 145);
    source.fill();

    // Eyes and eyebrows (negative space)
    source.fillStyle = "#fff";

    source.beginPath();
    source.ellipse(166, 175, 20, 5, 0, 0, Math.PI * 2);
    source.ellipse(253, 175, 20, 5, 0, 0, Math.PI * 2);
    source.fill();

    // Nose
    source.strokeStyle = "#fff";
    source.lineWidth = 3;
    source.beginPath();
    source.moveTo(210, 180);
    source.lineTo(200, 235);
    source.lineTo(216, 240);
    source.stroke();

    // Mouth
    source.beginPath();
    source.ellipse(210, 267, 24, 5, 0, 0, Math.PI);
    source.stroke();

    // Face light areas
    source.globalAlpha = 0.4;
    source.fillStyle = "#fff";

    source.beginPath();
    source.ellipse(155, 220, 15, 25, -0.2, 0, Math.PI * 2);
    source.ellipse(265, 220, 15, 25, 0.2, 0, Math.PI * 2);
    source.fill();

    source.globalAlpha = 1;

    /* SAMPLE PARTICLES */

    const pixels = source.getImageData(0, 0, SIZE, SIZE).data;

    const particles: {
      x: number;
      y: number;
      size: number;
      alpha: number;
      phase: number;
    }[] = [];

    const step = 3;

    for (let y = 0; y < SIZE; y += step) {
      for (let x = 0; x < SIZE; x += step) {
        const index = (y * SIZE + x) * 4;
        const alpha = pixels[index + 3];

        if (alpha > 100) {
          // Slightly irregular particle distribution
          if (Math.random() > 0.16) {
            particles.push({
              x: x + (Math.random() - 0.5) * 2,
              y: y + (Math.random() - 0.5) * 2,
              size: Math.random() * 1.15 + 0.25,
              alpha: Math.random() * 0.55 + 0.18,
              phase: Math.random() * Math.PI * 2,
            });
          }
        }
      }
    }

    /* CANVAS SIZE */

    let width = 0;
    let height = 0;
    let frame = 0;
    let animationId = 0;

    const pointer = {
      x: -1000,
      y: -1000,
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = rect.width;
      height = rect.height;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();

      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointer.x = -1000;
      pointer.y = -1000;
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerleave", onPointerLeave);

    /* ANIMATION LOOP */

    const draw = () => {
      frame += 0.012;

      ctx.clearRect(0, 0, width, height);

      const scale = Math.min(width, height) / SIZE;
      const offsetX = (width - SIZE * scale) / 2;
      const offsetY = (height - SIZE * scale) / 2;

      for (const particle of particles) {
        const baseX = offsetX + particle.x * scale;
        const baseY = offsetY + particle.y * scale;

        let x = baseX;
        let y = baseY;

        if (!reduce) {
          // Organic floating movement
          x += Math.sin(frame + particle.phase) * 1.2;
          y += Math.cos(frame * 0.8 + particle.phase) * 1.4;

          // Mouse interaction
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 65 && distance > 0) {
            const force = (65 - distance) / 65;

            x += (dx / distance) * force * 12;
            y += (dy / distance) * force * 12;
          }
        }

        ctx.beginPath();

        ctx.arc(
          x,
          y,
          Math.max(0.35, particle.size * scale),
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(0,0,0,${particle.alpha})`;
        ctx.fill();
      }

      if (!reduce) {
        animationId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      observer.disconnect();

      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [reduce]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Abstract particle portrait"
      role="img"
      className="h-full w-full"
    />
  );
}

/* ================================================================ */
/* MAIN PAGE                                                         */
/* ================================================================ */

export default function AboutPage() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);

  const reduce = useReducedMotion();

  const current = SLIDES[active];

  const changeSlide = useCallback(
    (next: number) => {
      if (next < 0 || next >= SLIDES.length) return;

      setDirection(next > active ? 1 : -1);
      setActive(next);
    },
    [active]
  );

  /* KEYBOARD NAVIGATION */

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        changeSlide(Math.min(active + 1, SLIDES.length - 1));
      }

      if (event.key === "ArrowLeft") {
        changeSlide(Math.max(active - 1, 0));
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, changeSlide]);

  return (
    <main className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-white text-neutral-900 selection:bg-neutral-900 selection:text-white">

      {/* ================================================== */}
      {/* SIDE PREVIEWS                                      */}
      {/* ================================================== */}

      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-between px-8 sm:px-16">

        {/* PREVIOUS PREVIEW */}

        <AnimatePresence mode="wait">
          {active > 0 && (
            <motion.div
              key={`left-${active}`}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 0.13, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.6 }}
              className="hidden max-w-[190px] text-sm leading-relaxed text-neutral-500 blur-[9px] md:block"
            >
              {SLIDES[active - 1].quote}
            </motion.div>
          )}
        </AnimatePresence>

        {/* NEXT PREVIEW */}

        <AnimatePresence mode="wait">
          {active < SLIDES.length - 1 && (
            <motion.div
              key={`right-${active}`}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 0.13, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.6 }}
              className="hidden max-w-[190px] text-sm leading-relaxed text-neutral-500 blur-[9px] md:block"
            >
              {SLIDES[active + 1].quote}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ================================================== */}
      {/* NAVIGATION ARROWS                                  */}
      {/* ================================================== */}

      <button
        type="button"
        onClick={() => changeSlide(active - 1)}
        disabled={active === 0}
        aria-label="Previous section"
        className="absolute left-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-all hover:bg-neutral-100 hover:text-black disabled:opacity-30 sm:left-8"
      >
        <ChevronLeft size={21} strokeWidth={1.5} />
      </button>

      <button
        type="button"
        onClick={() => changeSlide(active + 1)}
        disabled={active === SLIDES.length - 1}
        aria-label="Next section"
        className="absolute right-4 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-all hover:bg-neutral-100 hover:text-black disabled:opacity-30 sm:right-8"
      >
        <ChevronRight size={21} strokeWidth={1.5} />
      </button>

      {/* ================================================== */}
      {/* MAIN EXPERIENCE                                    */}
      {/* ================================================== */}

      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center px-8 pt-12">

        {/* PARTICLE PORTRAIT */}

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: EASE }}
          className="relative h-[280px] w-[280px] sm:h-[390px] sm:w-[390px]"
        >
          <ParticlePortrait />
        </motion.div>

        {/* QUOTE */}

        <div className="relative mt-8 min-h-[145px] w-full max-w-xl text-center sm:mt-10">

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={active}
              custom={direction}
              initial={
                reduce
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      y: direction * 16,
                      filter: "blur(8px)",
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
              }}
              exit={{
                opacity: 0,
                y: direction * -12,
                filter: "blur(6px)",
              }}
              transition={{
                duration: 0.65,
                ease: EASE,
              }}
              className="absolute inset-x-0 top-0 flex flex-col items-center"
            >
              <span className="mb-5 text-[9px] uppercase tracking-[0.28em] text-neutral-400">
                {current.kicker}
              </span>

              <h1 className="max-w-lg text-[19px] font-normal leading-[1.5] tracking-[-0.045em] text-neutral-800 sm:text-[22px]">
                {current.quote}
              </h1>

              <p className="mt-4 text-xs tracking-tight text-neutral-400">
                {current.author}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* DESCRIPTION */}

        <AnimatePresence mode="wait">
          <motion.p
            key={`description-${active}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45 }}
            className="mt-2 max-w-sm text-center text-[11px] leading-[1.8] text-neutral-400 sm:text-xs"
          >
            {current.description}
          </motion.p>
        </AnimatePresence>

      </div>

      {/* ================================================== */}
      {/* PAGINATION                                         */}
      {/* ================================================== */}

      <div className="absolute bottom-[92px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5">
        {SLIDES.map((slide, index) => (
          <button
            key={slide.kicker}
            type="button"
            onClick={() => changeSlide(index)}
            aria-label={`Go to section ${index + 1}`}
            aria-current={active === index ? "step" : undefined}
            className={`rounded-full transition-all duration-500 ${
              active === index
                ? "h-1.5 w-5 bg-neutral-700"
                : "h-1.5 w-1.5 bg-neutral-300 hover:bg-neutral-500"
            }`}
          />
        ))}
      </div>

      {/* ================================================== */}
      {/* BOTTOM CLOSE BUTTON                                */}
      {/* ================================================== */}

      <Link
        href="/"
        aria-label="Return to homepage"
        className="absolute bottom-7 left-1/2 z-40 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition-all hover:rotate-90 hover:bg-neutral-200"
      >
        <X size={16} strokeWidth={2} />
      </Link>

      {/* ================================================== */}
      {/* SECTION COUNTER                                    */}
      {/* ================================================== */}

      <span className="absolute bottom-9 right-8 hidden text-[9px] tracking-[0.2em] text-neutral-300 sm:block">
        {String(active + 1).padStart(2, "0")} /{" "}
        {String(SLIDES.length).padStart(2, "0")}
      </span>

    </main>
  );
}
