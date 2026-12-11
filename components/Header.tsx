"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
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
  const headerRef = useRef<HTMLElement>(null);

  const isResume = pathname === "/resume";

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
        {/* Stacked Personal Brand Monogram */}
        <Link
          href="/"
          onClick={(e) => handleLinkClick(e, "/")}
          className={`group flex flex-col justify-center rounded-full px-2.5 py-0.5 text-[var(--text)] transition-opacity hover:opacity-85 ${FOCUS_RING}`}
          aria-label="Pratik Sawant home"
        >
          <span className="font-mono text-[8px] font-medium uppercase leading-none tracking-[0.06em] text-[var(--text-3)]">
            dev
          </span>
          <span className="flex items-center gap-0.5 font-display text-[15px] font-extrabold leading-[0.95] tracking-[-0.04em] text-[var(--text)]">
            <span>pratik</span>
            <span className="mt-1 inline-block size-1.5 rounded-full bg-[var(--text)]" aria-hidden="true" />
          </span>
        </Link>

        {/* Desktop Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-0.5 text-[13px] font-medium"
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className={`rounded-full px-3 py-1 text-[var(--text-2)] transition-colors hover:bg-[var(--ink-5)] hover:text-[var(--text)] ${FOCUS_RING}`}
            >
              {item.label}
            </Link>
          ))}

          <Link
            href="/resume"
            onClick={(e) => handleLinkClick(e, "/resume")}
            aria-current={isResume ? "page" : undefined}
            className={`rounded-full px-3 py-1 transition-colors ${FOCUS_RING} ${
              isResume
                ? "bg-[var(--ink-12)] font-semibold text-[var(--text)] ring-1 ring-inset ring-[var(--line-2)]"
                : "text-[var(--text-2)] hover:bg-[var(--ink-5)] hover:text-[var(--text)]"
            }`}
          >
            Resume
          </Link>
        </nav>

        {/* Mobile Concise Links */}
        <nav
          aria-label="Mobile quick links"
          className="flex items-center gap-0.5 text-xs font-medium md:hidden"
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
        </nav>

        <span
          className="mx-1 hidden h-4 w-px bg-[var(--line-2)] sm:block"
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
              className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--text-3)] transition-colors hover:bg-[var(--ink-5)] hover:text-[var(--text)] ${FOCUS_RING}`}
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
          className={`flex size-8 items-center justify-center rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] text-[var(--text-2)] transition-colors hover:text-[var(--text)] md:hidden ${FOCUS_RING}`}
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
            className="pointer-events-auto mt-2 w-full max-w-xs rounded-2xl border border-[var(--line-2)] bg-[var(--surface-elev-95)] p-3 shadow-2xl backdrop-blur-xl md:hidden"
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
