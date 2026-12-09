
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
  BadgeCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

/* ================================================================ */
/* CONFIGURATION                                                     */
/* ================================================================ */

const SOCIALS = [
  {
    label: "Instagram",
    href: "https://instagram.com/sorci_digit",
    Icon: Instagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/sorci-digit/",
    Icon: Linkedin,
  },
  {
    label: "WhatsApp",
    href: "https://wa.me/22777042181",
    Icon: MessageCircle,
  },
];

const MENU = [
  { label: "Home", href: "/" },
  { label: "About", href: "/a-propos" },
  { label: "Selected Work", href: "/portfolio" },
  { label: "Journal", href: "/blog" },
  { label: "Dashboard", href: "/admin" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* ================================================================ */
/* TIKTOK ICON                                                       */
/* ================================================================ */

function TikTokIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.9 2.9 0 0 1-2.9 2.9 2.9 2.9 0 1 1 2.9-2.9c0-.17-.01-.33-.04-.49V11.7a6.35 6.35 0 1 0 3.45 5.67V10.4a8.26 8.26 0 0 0 4.83 1.55V8.5a4.84 4.84 0 0 1-1.02-.1z" />
    </svg>
  );
}

/* ================================================================ */
/* SOCIAL LINK                                                       */
/* ================================================================ */

function SocialLink({
  label,
  href,
  children,
}: {
  label: string;
  href: string;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      whileHover={reduce ? undefined : { scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      className="flex h-7 w-7 items-center justify-center rounded-full text-[#333] transition-colors hover:text-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
    >
      {children}
    </motion.a>
  );
}

/* ================================================================ */
/* NAVBAR                                                            */
/* ================================================================ */

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const pathname = usePathname();
  const reduce = useReducedMotion();

  const wrapRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLElement>(null);

  /* CLOSE MENU */

  const closeMenu = useCallback((restoreFocus = false) => {
    setMenuOpen(false);

    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  /* CLOSE ON ROUTE CHANGE */

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  /* ESCAPE + OUTSIDE CLICK */

  useEffect(() => {
    if (!menuOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu(true);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!wrapRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [menuOpen, closeMenu]);

  /* AUTO FOCUS MENU */

  useEffect(() => {
    if (!menuOpen) return;

    const id = requestAnimationFrame(() => {
      listRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    });

    return () => cancelAnimationFrame(id);
  }, [menuOpen]);

  /* KEYBOARD NAVIGATION */

  const onMenuKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      return;
    }

    const items = Array.from(
      listRef.current?.querySelectorAll<HTMLAnchorElement>("a") ?? []
    );

    if (items.length === 0) return;

    event.preventDefault();

    const current = items.indexOf(
      document.activeElement as HTMLAnchorElement
    );

    let next = current;

    if (event.key === "ArrowDown") {
      next = current < 0 ? 0 : (current + 1) % items.length;
    }

    if (event.key === "ArrowUp") {
      next = current <= 0 ? items.length - 1 : current - 1;
    }

    if (event.key === "Home") next = 0;
    if (event.key === "End") next = items.length - 1;

    items[next]?.focus();
  };

  /* ACTIVE ROUTE */

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between bg-transparent px-5 py-4 sm:px-12 sm:py-5">

      {/* ================================================== */}
      {/* LOGO                                               */}
      {/* ================================================== */}

      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <Link
          href="/"
          aria-label="Home Sorci Digit"
          className="block rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black"
        >
          <Image
            src="/1.png"
            alt="Sorci Digit"
            width={64}
            height={64}
            priority
            className="h-[58px] w-[58px] object-contain sm:h-9 sm:w-9 dark:invert"
          />
        </Link>
      </motion.div>

      {/* ================================================== */}
      {/* RIGHT CONTROLS                                     */}
      {/* ================================================== */}

      <motion.div
        initial={reduce ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
        className="flex items-center gap-3 sm:gap-3"
      >

        {/* ================================================ */}
        {/* MOBILE SOCIAL PILL                               */}
        {/* ================================================ */}

        <div className="flex items-center gap-1 rounded-full bg-[#F5F5F5] px-2.5 py-2 sm:gap-1.5 sm:px-3 md:hidden">

          <SocialLink
            label="Instagram"
            href="https://instagram.com/sorci_digit"
          >
            <Instagram size={18} strokeWidth={2} />
          </SocialLink>

          <SocialLink
            label="TikTok"
            href="https://www.tiktok.com/"
          >
            <TikTokIcon size={18} />
          </SocialLink>

          {/* VERIFIED */}

          <span
            className="flex h-7 w-7 items-center justify-center"
            aria-label="Verified"
            title="Verified"
          >
            <BadgeCheck
              size={20}
              className="fill-[#2997ED] text-white"
              strokeWidth={2.3}
            />
          </span>
        </div>

        {/* ================================================ */}
        {/* DESKTOP SOCIAL PILL                              */}
        {/* ================================================ */}

        <div className="hidden items-center gap-1.5 rounded-full bg-[#F5F5F5] px-2.5 py-1.5 md:flex">
          {SOCIALS.map(({ label, href, Icon }) => (
            <SocialLink key={label} label={label} href={href}>
              <Icon size={17} strokeWidth={2} />
            </SocialLink>
          ))}
        </div>

        {/* ================================================ */}
        {/* VIDEO / START PROJECT                            */}
        {/* ================================================ */}

        <motion.div
          whileHover={reduce ? undefined : { scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
        >
          <Link
            href="/get-started"
            aria-label="Start a project"
            className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F5] text-[#333] transition-colors hover:bg-[#EBEBEB] sm:h-10 sm:w-10"
          >
            <VideoIcon
              className="h-5 w-5 sm:h-[18px] sm:w-[18px]"
              fill="currentColor"
              strokeWidth={1.5}
            />
          </Link>
        </motion.div>

        {/* ================================================ */}
        {/* PLUS / MENU                                      */}
        {/* ================================================ */}

        <div className="relative" ref={wrapRef}>
          <motion.button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            whileTap={{ scale: 0.9 }}
            animate={{ scale: menuOpen ? 1.06 : 1 }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 24,
            }}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-controls="navbar-menu"
            className="relative flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F5] text-[#333] transition-colors hover:bg-[#EBEBEB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:h-10 sm:w-10"
          >
            {/* ANIMATION BURST */}

            <AnimatePresence>
              {menuOpen && (
                <motion.span
                  key="burst"
                  aria-hidden="true"
                  initial={{ opacity: 0.35, scale: 0.7 }}
                  animate={{ opacity: 0, scale: 2.6 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.55, ease: EASE }}
                  className="pointer-events-none absolute inset-0 rounded-full bg-black/15"
                />
              )}
            </AnimatePresence>

            {/* PLUS ICON */}

            <motion.span
              animate={{ rotate: menuOpen ? 45 : 0 }}
              transition={{
                type: "spring",
                stiffness: 500,
                damping: 26,
              }}
              className="relative flex"
            >
              <Plus size={20} strokeWidth={1.8} />
            </motion.span>
          </motion.button>

          {/* ============================================== */}
          {/* MENU PANEL                                     */}
          {/* ============================================== */}

          <AnimatePresence>
            {menuOpen && (
              <>
                {/* OUTSIDE BACKDROP */}

                <motion.button
                  aria-label="Close menu"
                  tabIndex={-1}
                  onClick={() => setMenuOpen(false)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 cursor-default bg-transparent"
                />

                {/* MENU */}

                <motion.nav
                  id="navbar-menu"
                  ref={listRef}
                  role="menu"
                  aria-label="Main navigation"
                  onKeyDown={onMenuKeyDown}
                  initial={
                    reduce
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: -34,
                          scale: 0.1,
                          borderRadius: 999,
                          filter: "blur(6px)",
                        }
                  }
                  animate={
                    reduce
                      ? { opacity: 1 }
                      : {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          borderRadius: 16,
                          filter: "blur(0px)",
                        }
                  }
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          y: -24,
                          scale: 0.12,
                          borderRadius: 999,
                          filter: "blur(4px)",
                        }
                  }
                  transition={
                    reduce
                      ? { duration: 0.2 }
                      : {
                          type: "spring",
                          stiffness: 340,
                          damping: 26,
                          mass: 0.85,
                          borderRadius: {
                            type: "tween",
                            duration: 0.22,
                            ease: EASE,
                          },
                        }
                  }
                  style={{ transformOrigin: "top right" }}
                  className="absolute right-0 top-[70px] z-50 w-64 origin-top-right rounded-2xl border border-black/[0.04] bg-white/95 p-2 shadow-[0_18px_50px_rgba(0,0,0,0.16)] backdrop-blur sm:top-14"
                >
                  {MENU.map((item, index) => {
                    const active = isActive(item.href);

                    return (
                      <motion.div
                        key={item.href}
                        role="none"
                        initial={
                          reduce
                            ? false
                            : { opacity: 0, y: 8, scale: 0.96 }
                        }
                        animate={{
                          opacity: 1,
                          y: 0,
                          scale: 1,
                        }}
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
