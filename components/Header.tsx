"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { playTactileClick } from "@/lib/sound";

const NAV_ITEMS = [
  { href: "/#work", label: "Work" },
  { href: "/#craft", label: "Craft" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    mounted,
    theme,
    toggleTheme,
    soundEnabled,
    setCommandOpen,
    agentMode,
    setAgentMode,
    navigateHomeHash,
  } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const logoStrokeRef = useRef<SVGPathElement>(null);

  const isResume = pathname === "/resume";
  const isAi = pathname === "/ai";

  // Kedar-style continuous 7s vector monogram stroke-trim loop via GSAP
  useGSAP(
    () => {
      const path = logoStrokeRef.current;
      if (!path) return;
      const len = path.getTotalLength();
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: 0 });
        const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.8 });
        tl.to(path, {
          strokeDashoffset: -len,
          duration: 1.35,
          ease: "power3.inOut",
        })
          .set(path, { strokeDashoffset: len })
          .to(path, {
            strokeDashoffset: 0,
            duration: 1.55,
            ease: "power3.inOut",
          });
      });
    },
    { scope: headerRef },
  );

  useEffect(() => {
    router.prefetch("/resume");
    router.prefetch("/");
  }, [router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [menuOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    playTactileClick(soundEnabled);
    setMenuOpen(false);
    if (href.startsWith("/#") && agentMode) {
      if (pathname === "/") {
        e.preventDefault();
        navigateHomeHash(href.slice(1));
      } else {
        setAgentMode(false);
      }
      return;
    }
    if (agentMode) setAgentMode(false);
  };

  return (
    <header
      ref={headerRef}
      className="pointer-events-none fixed inset-x-0 top-3 z-40 flex flex-col items-center px-3 print:hidden"
    >
      {/* Centered Floating Capsule Navbar (amajaying.com exact structure) */}
      <div className="pointer-events-auto flex items-center gap-0.5 rounded-full border border-[var(--line-2)] bg-[var(--surface-elev-95)] px-2.5 py-1.5 shadow-[0_14px_38px_-12px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        {/* Pill-Framed Kinetic Vector Monogram + Stacked Brand Signature (GSAP + Motion) */}
        <Link
          href="/"
          onClick={(e) => handleLinkClick(e, "/")}
          className={`group relative flex items-center gap-2 rounded-full px-2 py-0.5 text-[var(--text)] ${FOCUS_RING}`}
          aria-label="Pratik Sawant home"
        >
          {/* Compact pill-framed vector P emblem with continuous GSAP stroke-trim loop */}
          <span
            aria-hidden="true"
            className="relative flex h-6 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] transition-colors duration-300 group-hover:border-[var(--live)]"
          >
            <svg viewBox="0 0 28 20" className="h-3.5 w-5" fill="none">
              {/* Subtle guide baseline */}
              <path
                d="M7 16V4H16.5C19 4 20.5 5.4 20.5 7.6C20.5 9.8 19 11.2 16.5 11.2H10.5"
                stroke="var(--line-2)"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Active GSAP-traced vector path */}
              <path
                ref={logoStrokeRef}
                d="M7 16V4H16.5C19 4 20.5 5.4 20.5 7.6C20.5 9.8 19 11.2 16.5 11.2H10.5"
                stroke="var(--live)"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Bezier vertex anchor squares */}
              <rect x="5.5" y="2.5" width="2.6" height="2.6" fill="var(--text)" />
              <rect x="5.5" y="14.5" width="2.6" height="2.6" fill="var(--live)" />
            </svg>
          </span>

          <span className="relative flex flex-col justify-center">
            <span className="font-mono text-[8px] font-medium uppercase leading-none tracking-[0.06em] text-[var(--text-3)] transition-all duration-300 group-hover:tracking-[0.14em] group-hover:text-[var(--live)]">
              dev · ai
            </span>
            <span className="relative flex items-center gap-0.5 font-display text-[15px] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--text)]">
              <motion.span
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                pratik
              </motion.span>
              <span className="relative mt-1 flex size-2 items-center justify-center" aria-hidden="true">
                <span className="absolute inset-0 rounded-full bg-[var(--live)] opacity-0 transition-transform duration-500 group-hover:scale-150 group-hover:opacity-35" />
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 460, damping: 18, delay: 0.16 }}
                  className="relative inline-block size-1.5 rounded-full bg-[var(--live)] transition-transform duration-300 group-hover:scale-125"
                />
              </span>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 left-0 h-[1.5px] w-full origin-left scale-x-0 rounded-full bg-gradient-to-r from-[var(--live)] via-[var(--live)] to-transparent transition-transform duration-300 ease-out group-hover:scale-x-100"
              />
            </span>
          </span>
        </Link>

        {/* Desktop Links with Motion layoutId Sliding Pill & 4-step Stepped Pixel Icons */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredNav(null)}
          className="only-md-up flex items-center gap-0.5 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isHighlighted = hoveredNav === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setHoveredNav(item.href)}
                onClick={(e) => handleLinkClick(e, item.href)}
                className={`group/nav relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${
                  isHighlighted ? "text-[var(--text)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
                } ${FOCUS_RING}`}
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="header-nav-pill"
                    transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1] }}
                    className="pointer-events-none absolute inset-0 rounded-full bg-[var(--ink-10)] ring-1 ring-inset ring-[var(--line)]"
                    aria-hidden="true"
                  />
                )}
                <motion.svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className="relative z-10 size-2.5 text-[var(--text-3)] transition-colors group-hover/nav:text-[var(--live)]"
                  animate={isHighlighted ? { rotate: 90 } : { rotate: 0 }}
                  transition={{ duration: 0.36, ease: "linear" }}
                  fill="currentColor"
                >
                  <rect x="1" y="1" width="3" height="3" />
                  <rect x="8" y="1" width="3" height="3" />
                  <rect x="1" y="8" width="3" height="3" />
                  <rect x="8" y="8" width="3" height="3" opacity="0.45" />
                </motion.svg>
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}

          <Link
            href="/resume"
            prefetch={true}
            onMouseEnter={() => {
              setHoveredNav("/resume");
              router.prefetch("/resume");
            }}
            onClick={(e) => handleLinkClick(e, "/resume")}
            aria-current={isResume ? "page" : undefined}
            className={`group/nav relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${FOCUS_RING} ${
              isResume || hoveredNav === "/resume"
                ? "font-semibold text-[var(--text)]"
                : "text-[var(--text-2)] hover:text-[var(--text)]"
            }`}
          >
            {(hoveredNav === "/resume" || (isResume && hoveredNav === null)) && (
              <motion.span
                layoutId="header-nav-pill"
                transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1] }}
                className="pointer-events-none absolute inset-0 rounded-full bg-[var(--ink-12)] ring-1 ring-inset ring-[var(--line-2)]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">Resume</span>
          </Link>

          <Link
            href="/ai"
            prefetch={true}
            onMouseEnter={() => {
              setHoveredNav("/ai");
              router.prefetch("/ai");
            }}
            onClick={(e) => handleLinkClick(e, "/ai")}
            aria-current={isAi ? "page" : undefined}
            className={`group/nav relative inline-flex items-center gap-1.5 rounded-full px-3 py-1 transition-colors ${FOCUS_RING} ${
              isAi || hoveredNav === "/ai"
                ? "font-semibold text-[var(--text)]"
                : "text-[var(--text-2)] hover:text-[var(--text)]"
            }`}
          >
            {(hoveredNav === "/ai" || (isAi && hoveredNav === null)) && (
              <motion.span
                layoutId="header-nav-pill"
                transition={{ duration: 0.42, ease: [0.65, 0, 0.35, 1] }}
                className="pointer-events-none absolute inset-0 rounded-full bg-[var(--ink-12)] ring-1 ring-inset ring-[var(--line-2)]"
                aria-hidden="true"
              />
            )}
            <span
              aria-hidden="true"
              className="relative z-10 inline-block size-1.5 rounded-full bg-[var(--live)]"
            />
            <span className="relative z-10">AI</span>
          </Link>
        </nav>

        {/* Mobile Concise Links */}
        <nav
          aria-label="Mobile quick links"
          className="only-below-md flex items-center gap-0.5 text-xs font-medium"
        >
          <Link
            href="/#work"
            onClick={(e) => handleLinkClick(e, "/#work")}
            className={`rounded-full px-2.5 py-1 text-[var(--text-2)] hover:bg-[var(--ink-5)] hover:text-[var(--text)] ${FOCUS_RING}`}
          >
            Work
          </Link>
          <Link
            href="/resume"
            prefetch={true}
            onClick={(e) => handleLinkClick(e, "/resume")}
            aria-current={isResume ? "page" : undefined}
            className={`rounded-full px-2.5 py-1 ${FOCUS_RING} ${
              isResume
                ? "bg-[var(--ink-12)] font-semibold text-[var(--text)] ring-1 ring-inset ring-[var(--line-2)]"
                : "text-[var(--text-2)] hover:bg-[var(--ink-5)] hover:text-[var(--text)]"
            }`}
          >
            Resume
          </Link>
          <Link
            href="/ai"
            prefetch={true}
            onClick={(e) => handleLinkClick(e, "/ai")}
            aria-current={isAi ? "page" : undefined}
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${FOCUS_RING} ${
              isAi
                ? "bg-[var(--ink-12)] font-semibold text-[var(--text)] ring-1 ring-inset ring-[var(--line-2)]"
                : "text-[var(--text-2)] hover:bg-[var(--ink-5)] hover:text-[var(--text)]"
            }`}
          >
            <span
              aria-hidden="true"
              className="inline-block size-1.5 rounded-full bg-[var(--live)]"
            />
            <span>AI</span>
          </Link>
        </nav>

        <span
          className="only-sm-up mx-1 block h-4 w-px bg-[var(--line-2)]"
          aria-hidden="true"
        />

        {/* Ctrl K / Command Trigger */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                setCommandOpen(true);
              }}
              aria-label="Open command menu"
              className={`only-sm-up inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-3)] transition-colors hover:bg-[var(--ink-5)] hover:text-[var(--text)] ${FOCUS_RING}`}
            >
              <span>Ctrl</span>
              <span className="rounded border border-[var(--line-2)] px-1 py-px text-[10px] leading-none text-[var(--text-2)]">
                K
              </span>
            </button>
          </TooltipTrigger>
          <TooltipContent>Command menu &amp; quick jump (⌘K / Ctrl+K)</TooltipContent>
        </Tooltip>

        {/* Arc Reactor Theme Switcher Pill (Dark Charcoal <-> Warm Cream Paper) */}
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label={
                !mounted
                  ? "Toggle color theme"
                  : theme === "dark"
                    ? "Switch to light warm paper theme"
                    : "Switch to dark charcoal theme"
              }
              className={`group relative flex size-8 items-center justify-center rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] text-[var(--text-2)] transition-all duration-300 hover:border-[#38bdf8]/60 hover:text-[var(--text)] hover:shadow-[0_0_16px_rgba(56,189,248,0.28)] active:scale-90 ${FOCUS_RING}`}
            >
              {/* Subtle Rotating Arc Reactor Core Ring */}
              <svg
                aria-hidden="true"
                viewBox="0 0 32 32"
                className="pointer-events-none absolute inset-0 size-8 text-[#38bdf8]/55 opacity-45 transition-all duration-500 group-hover:rotate-90 group-hover:opacity-100"
                fill="none"
              >
                <circle
                  cx="16"
                  cy="16"
                  r="13.5"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="6 4 3 4"
                />
              </svg>

              {mounted ? (
                <motion.span
                  key={theme}
                  initial={{ rotate: -45, scale: 0.72, opacity: 0.5 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  className="relative z-10 flex items-center justify-center"
                >
                  {theme === "dark" ? (
                    <Sun size={13} strokeWidth={1.9} className="text-[#38bdf8] group-hover:text-[#7dd3fc]" />
                  ) : (
                    <Moon size={13} strokeWidth={1.9} className="text-[#0ea5e9] group-hover:text-[#0284c7]" />
                  )}
                </motion.span>
              ) : (
                <span className="relative z-10 size-[13px]" aria-hidden="true" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>
            {mounted
              ? `Switch to ${theme === "dark" ? "warm cream light" : "charcoal dark"} mode`
              : "Toggle color theme"}
          </TooltipContent>
        </Tooltip>

        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => {
            playTactileClick(soundEnabled);
            setMenuOpen((o) => !o);
          }}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className={`only-below-md flex size-8 items-center justify-center rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] text-[var(--text-2)] transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
        >
          {menuOpen ? <X size={14} /> : <Menu size={14} />}
        </button>
      </div>

      {/* Compact Mobile Menu Popover */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="only-below-md pointer-events-auto mt-2 w-full max-w-xs rounded-2xl border border-[var(--line-2)] bg-[var(--surface-elev-95)] p-3 shadow-2xl backdrop-blur-xl"
          >
            <div className="grid grid-cols-2 gap-1.5 font-sans text-xs">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleLinkClick(e, item.href)}
                  className={`rounded-xl px-3 py-2 font-medium text-[var(--text-2)] transition-colors hover:bg-[var(--ink-5)] hover:text-[var(--text)] ${FOCUS_RING}`}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/resume"
                onClick={(e) => handleLinkClick(e, "/resume")}
                aria-current={isResume ? "page" : undefined}
                className={`rounded-xl px-3 py-2 font-semibold text-[var(--text)] transition-colors ${FOCUS_RING} ${
                  isResume
                    ? "bg-[var(--ink-12)] ring-1 ring-inset ring-[var(--line-2)]"
                    : "bg-[var(--ink-10)] hover:bg-[var(--ink-12)]"
                }`}
              >
                Resume ↗
              </Link>
              <Link
                href="/ai"
                onClick={(e) => handleLinkClick(e, "/ai")}
                aria-current={isAi ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-semibold text-[var(--text)] transition-colors ${FOCUS_RING} ${
                  isAi
                    ? "bg-[var(--ink-12)] ring-1 ring-inset ring-[var(--line-2)]"
                    : "bg-[var(--ink-10)] hover:bg-[var(--ink-12)]"
                }`}
              >
                <span className="inline-block size-1.5 rounded-full bg-[var(--live)]" />
                <span>AI Studio</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled);
                  setMenuOpen(false);
                  setCommandOpen(true);
                }}
                className={`rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3 py-2 text-left font-mono text-[11px] font-medium text-[var(--text)] transition-colors hover:bg-[var(--ink-5)] ${FOCUS_RING}`}
              >
                ⌘K Command
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
