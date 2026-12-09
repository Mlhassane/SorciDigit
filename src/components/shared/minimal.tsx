"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ================================================================ */
/* MOTION                                                            */
/* ================================================================ */

export function FadeIn({
  children,
  delay = 0,
  y = 10,
  className,
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.65, delay, ease: EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ================================================================ */
/* LAYOUT                                                            */
/* ================================================================ */

export function PageShell({
  children,
  className = "",
  width = "860px",
}: {
  children: ReactNode;
  className?: string;
  width?: string;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[color:var(--sd-bg)] px-5 pb-28 pt-32 text-[color:var(--sd-fg)] sm:pt-36">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(55% 38% at 50% 0%, rgba(120,140,255,0.07), transparent 70%), radial-gradient(35% 28% at 80% 60%, rgba(255,170,200,0.05), transparent 70%)",
        }}
      />

      <div
        className={`relative mx-auto w-full ${className}`}
        style={{ maxWidth: width }}
      >
        {children}
      </div>
    </main>
  );
}

export function PageHeader({
  kicker,
  title,
  intro,
  children,
}: {
  kicker: string;
  title: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="mb-16 sm:mb-20">
      <FadeIn>
        <span className="text-[10px] uppercase tracking-[0.24em] text-[color:var(--sd-faint)]">
          {kicker}
        </span>
      </FadeIn>

      <FadeIn delay={0.08}>
        <h1 className="mt-4 max-w-[22ch] text-[30px] font-normal leading-[1.14] tracking-[-0.035em] text-[color:var(--sd-fg)] sm:text-[40px]">
          {title}
        </h1>
      </FadeIn>

      {intro && (
        <FadeIn delay={0.16}>
          <p className="mt-5 max-w-[48ch] text-[14px] leading-[1.65] tracking-[-0.01em] text-[color:var(--sd-muted)]">
            {intro}
          </p>
        </FadeIn>
      )}

      {children}
    </header>
  );
}

export function Kicker({ children }: { children: ReactNode }) {
  return (
    <span className="text-[10px] uppercase tracking-[0.24em] text-[color:var(--sd-faint)]">
      {children}
    </span>
  );
}

export function Section({
  label,
  children,
  className = "",
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`border-t border-[color:var(--sd-line)] pt-10 ${className}`}
    >
      {label && (
        <FadeIn>
          <Kicker>{label}</Kicker>
        </FadeIn>
      )}
      {children}
    </section>
  );
}

/* ================================================================ */
/* LINKS & PILLS                                                     */
/* ================================================================ */

export function ArrowLink({
  href,
  children,
  external = false,
  className = "",
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  const classes = `group inline-flex items-center gap-1.5 text-[12px] tracking-tight text-[color:var(--sd-fg)] transition-colors hover:text-black ${className}`;

  const body = (
    <>
      <span className="border-b border-transparent pb-px transition-colors group-hover:border-[color:var(--sd-line)]">
        {children}
      </span>
      <ArrowUpRight
        size={13}
        className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
      >
        {body}
      </a>
    );
  }

  return (
    <Link href={href} className={classes}>
      {body}
    </Link>
  );
}

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-1.5 text-[11px] tracking-tight text-[color:var(--sd-faint)] transition-colors hover:text-[color:var(--sd-fg)]"
    >
      <ArrowLeft
        size={13}
        className="transition-transform duration-300 group-hover:-translate-x-0.5"
      />
      {children}
    </Link>
  );
}

export function PillLink({
  href,
  children,
  surface = false,
}: {
  href: string;
  children: ReactNode;
  surface?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 rounded-full border border-[color:var(--sd-line)] px-4 py-2.5 text-[12px] tracking-tight text-[color:var(--sd-fg)] transition-colors ${
        surface
          ? "bg-[color:var(--sd-surface)] hover:bg-[color:var(--sd-surface-strong)]"
          : "hover:bg-[color:var(--sd-surface)]"
      }`}
    >
      {children}
    </Link>
  );
}
