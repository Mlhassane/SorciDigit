"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Instagram,
  Linkedin,
  MessageCircle,
  Plus,
  VideoIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

const SOCIALS = [
  { label: "Instagram", href: "https://instagram.com/sorci_digit", Icon: Instagram },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/sorci-digit/",
    Icon: Linkedin,
  },
  { label: "WhatsApp", href: "https://wa.me/22777042181", Icon: MessageCircle },
];

const MENU = [
  { label: "Accueil", href: "/" },
  { label: "À propos", href: "/a-propos" },
  { label: "Services", href: "/services" },
  { label: "Réalisations", href: "/portfolio" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const reduce = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement>(null);

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu(true);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;
    const id = requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [menuOpen]);

  const onMenuKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []
    );
    if (items.length === 0) return;

    e.preventDefault();
    const current = items.indexOf(document.activeElement as HTMLAnchorElement);
    let next = current;

    if (e.key === "ArrowDown") next = current < 0 ? 0 : (current + 1) % items.length;
    if (e.key === "ArrowUp") next = current <= 0 ? items.length - 1 : current - 1;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = items.length - 1;
    items[next]?.focus();
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-transparent px-6 py-4 sm:px-12 sm:py-5">
      {/* LOGO */}
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <Link
          href="/"
          aria-label="Accueil Sorci Digit"
          className="block rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
        >
          <Image
            src="/1.png"
            alt="Sorci Digit"
            width={36}
            height={36}
            priority
            className="h-9 w-9 object-contain"
          />
        </Link>
      </motion.div>

      {/* RIGHT CONTROLS */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        className="flex items-center gap-2.5 sm:gap-3"
      >
        {/* SOCIAL PILL */}
        <div className="hidden items-center gap-2 rounded-full bg-[#F5F5F5] px-3 py-2 md:flex">
          {SOCIALS.map(({ label, href, Icon }) => (
            <motion.a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              whileHover={reduce ? undefined : { scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[#333] transition-colors hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <Icon size={19} strokeWidth={2} />
            </motion.a>
          ))}
        </div>

        {/* CTA PROJET */}
        <motion.div whileHover={reduce ? undefined : { y: -1 }} whileTap={{ scale: 0.96 }}>
          <Link
            href="/get-started"
            className="group flex items-center gap-1.5 rounded-full bg-black px-3.5 py-2.5 text-sm font-medium tracking-tight text-white transition-colors hover:bg-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:px-4"
          >
            <VideoIcon className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </motion.div>

        {/* PLUS / MENU */}
        <div className="relative" ref={wrapRef}>
          <motion.button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            whileTap={{ scale: 0.9 }}
            animate={{ scale: menuOpen ? 1.06 : 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 24 }}
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="navbar-menu"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F5F5] text-[#333] transition-colors hover:bg-[#EBEBEB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <AnimatePresence>
              {menuOpen && (
                <motion.span
                  key="burst"
                  aria-hidden
                  initial={{ opacity: 0.35, scale: 0.7 }}
                  animate={{ opacity: 0, scale: 2.6 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-black/15"
                />
              )}
            </AnimatePresence>
            <motion.span
              animate={{ rotate: menuOpen ? 45 : 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 26 }}
              className="relative flex"
            >
              <Plus size={19} strokeWidth={1.8} />
            </motion.span>
          </motion.button>

          {/* MENU PANEL – blooms out of the button */}
          <AnimatePresence>
            {menuOpen && (
              <>
                <motion.button
                  aria-label="Fermer le menu"
                  tabIndex={-1}
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 cursor-default bg-transparent"
                />

                <motion.nav
                  id="navbar-menu"
                  ref={listRef}
                  role="menu"
                  aria-label="Navigation principale"
                  onKeyDown={onMenuKeyDown}
                  initial={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, y: -34, scale: 0.1, borderRadius: 999, filter: "blur(6px)" }
                  }
                  animate={
                    reduce
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, scale: 1, borderRadius: 16, filter: "blur(0px)" }
                  }
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, y: -24, scale: 0.12, borderRadius: 999, filter: "blur(4px)" }
                  }
                  transition={
                    reduce
                      ? { duration: 0.2 }
                      : {
                          type: "spring",
                          stiffness: 340,
                          damping: 26,
                          mass: 0.85,
                          borderRadius: { type: "tween", duration: 0.22, ease: EASE },
                        }
                  }
                  style={{ transformOrigin: "top right" }}
                  className="absolute right-0 top-14 z-50 w-64 origin-top-right rounded-2xl border border-black/[0.04] bg-white/95 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.16)] backdrop-blur"
                >
                  {MENU.map((item, index) => {
                    const active = isActive(item.href);

                    return (
                      <motion.div
                        key={item.href}
                        role="none"
                        initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 520,
                          damping: 28,
                          delay: reduce ? 0 : 0.14 + index * 0.03,
                        }}
                      >
                        <Link
                          href={item.href}
                          role="menuitem"
                          aria-current={active ? "page" : undefined}
                          className={`group flex items-center justify-between rounded-xl px-4 py-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                            active
                              ? "bg-[#F5F5F5] font-medium text-black"
                              : "text-neutral-500 hover:bg-[#F8F8F8] hover:text-black"
                          }`}
                        >
                          {item.label}
                          <ArrowUpRight
                            size={15}
                            className="opacity-0 transition-opacity group-hover:opacity-100"
                          />
                        </Link>
                      </motion.div>
                    );
                  })}
                </motion.nav>
              </>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </header>
  );
}

export default Navbar;
