"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowUp,
  ArrowUpRight,
  Bot,
  Check,
  Download,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { TOTAL_EASTER_EGGS, useSite } from "@/components/SiteContext";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]";

export default function Footer() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    soundEnabled,
    toggleSound,
    agentMode,
    setAgentMode,
    navigateHomeHash,
    discoveredEggs,
    unlockEgg,
  } = useSite();

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [istTime, setIstTime] = useState("--:-- pm");
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const footerRef = useRef<HTMLElement>(null);
  const apertureOuterRef = useRef<SVGCircleElement>(null);
  const apertureInnerRef = useRef<SVGGElement>(null);

  // Kedar-style dual-track mechanical aperture dial animated continuously via GSAP
  useGSAP(
    () => {
      const outer = apertureOuterRef.current;
      const inner = apertureInnerRef.current;
      if (!outer || !inner) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(outer, {
          rotation: 360,
          transformOrigin: "50% 50%",
          duration: 24,
          repeat: -1,
          ease: "none",
        });
        gsap.to(inner, {
          rotation: -45,
          scale: 1.09,
          transformOrigin: "50% 50%",
          duration: 2.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: footerRef },
  );

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }).format(new Date());
        setIstTime(formatted.toLowerCase());
      } catch {
        setIstTime("ist");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => {
      clearInterval(timer);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    playTactileClick(soundEnabled, 780);
    try {
      await navigator.clipboard.writeText(RESUME_DATA.email);
      setCopiedEmail(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopiedEmail(false);
        copyTimerRef.current = null;
      }, 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSiteHashClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hash: string,
  ) => {
    playTactileClick(soundEnabled);
    if (agentMode) {
      if (pathname === "/") {
        e.preventDefault();
        navigateHomeHash(hash);
      } else {
        setAgentMode(false);
      }
    }
  };

  return (
    <footer
      ref={footerRef}
      id="contact"
      className="border-t border-[var(--line)] bg-[var(--bg)] pb-20 pt-20 print:hidden"
    >
      {/* Closing Centered CTA Card with Kedar Artboard Crop Marks & GSAP Rotating Aperture */}
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] px-6 py-14 text-center sm:px-12 sm:py-16">
          {/* Vector Artboard Corner Brackets */}
          <span aria-hidden="true" className="pointer-events-none absolute left-4 top-4 size-3 border-l border-t border-[var(--line-2)]" />
          <span aria-hidden="true" className="pointer-events-none absolute right-4 top-4 size-3 border-r border-t border-[var(--line-2)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 left-4 size-3 border-b border-l border-[var(--line-2)]" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-4 size-3 border-b border-r border-[var(--line-2)]" />

          {/* Dual-layer GSAP Rotating Aperture / Kinetic Dial */}
          <svg
            aria-hidden="true"
            viewBox="0 0 44 44"
            className="pointer-events-none only-sm-up absolute right-6 top-6 block size-9 text-[var(--live)] opacity-75"
            fill="none"
          >
            <circle
              ref={apertureOuterRef}
              cx="22"
              cy="22"
              r="18"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <g ref={apertureInnerRef}>
              <circle cx="22" cy="22" r="9.5" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
              <path d="M22 12.5V31.5M12.5 22H31.5" stroke="currentColor" strokeWidth="1" opacity="0.5" />
            </g>
          </svg>

          {/* Subtle Decorative Corner Metadata */}
          <span
            aria-hidden="true"
            className="pointer-events-none only-sm-up absolute bottom-6 right-6 inline-block rounded-full bg-[var(--blue-10)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--accent-blue)]"
          >
            Next.js 15
          </span>

          <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--text)] sm:text-[2.65rem]">
            <span className="text-[var(--text)]">Thank you. </span>
            <span className="text-[var(--text-3)]">Any questions?</span>
          </h2>

          <p className="mx-auto mt-3 max-w-md text-pretty text-sm leading-relaxed text-[var(--text-2)] sm:text-[15px]">
            AI &amp; Full Stack Engineer, open to select senior roles. Email is fastest.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            <motion.button
              type="button"
              onClick={handleCopyEmail}
              whileHover={{
                x: -3,
                y: -3,
                boxShadow: "4px 4px 0 var(--live)",
                transition: { duration: 0.24, ease: [0.2, 0.8, 0.2, 1] },
              }}
              whileTap={{ x: 0, y: 0 }}
              className={`inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-[13px] font-semibold text-[var(--bg)] ${FOCUS_RING}`}
            >
              {copiedEmail ? (
                <>
                  <Check size={13} />
                  <span>Copied!</span>
                </>
              ) : (
                <span>{RESUME_DATA.email}</span>
              )}
            </motion.button>

            <a
              href={RESUME_DATA.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] px-4 py-2.5 text-[13px] font-medium text-[var(--text)] transition-colors hover:border-[var(--text-3)] ${FOCUS_RING}`}
            >
              <span>LinkedIn</span>
              <ArrowUpRight size={12} />
            </a>

            <a
              href={RESUME_DATA.resumePdf}
              download="Pratik_Sawant_Resume.pdf"
              className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] px-4 py-2.5 text-[13px] font-medium text-[var(--text)] transition-colors hover:border-[var(--live)] hover:text-[var(--live)] ${FOCUS_RING}`}
            >
              <span>Résumé ↓</span>
              <Download size={12} className="opacity-70" />
            </a>
          </div>
        </div>
      </div>

      {/* Aligned Editorial Footer matching CTA Container Width & Clean Mobile Symmetry */}
      <div className="mx-auto mt-14 max-w-[1040px] px-5 text-xs text-[var(--text-2)] sm:px-8">
        <div className="border-t border-[var(--line)] pt-10">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-12">
            {/* Left Meta + Switches (centered on mobile, left-aligned on tablet/desktop) */}
            <div className="flex flex-col items-center space-y-3 text-center sm:col-span-6 sm:items-start sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[12px] sm:justify-start">
                <span className="num whitespace-nowrap text-[var(--text-2)]">
                  Navi Mumbai · {istTime}
                </span>

                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span aria-hidden="true" className="hidden text-[var(--text-3)] sm:inline">
                    ·
                  </span>
                  <span className="text-[var(--text-3)]">© 2026</span>
                  <span aria-hidden="true" className="text-[var(--text-3)]">
                    ·
                  </span>
                  <Dialog
                    onOpenChange={(open) => {
                      if (open) unlockEgg("colophon");
                    }}
                  >
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        onClick={() => playTactileClick(soundEnabled)}
                        className={`rounded underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                      >
                        v3 · edition ’26
                      </button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md p-6">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <DialogTitle>Colophon · Edition ’26</DialogTitle>
                          <DialogDescription className="mt-1">
                            Set in Hanken Grotesk &amp; JetBrains Mono. Built with Next.js 15, Radix Primitives &amp; Framer Motion.
                          </DialogDescription>
                        </div>
                        <DialogClose asChild>
                          <button
                            type="button"
                            className={`rounded-full border border-[var(--line-2)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-2)] hover:text-[var(--text)] ${FOCUS_RING}`}
                          >
                            Esc
                          </button>
                        </DialogClose>
                      </div>
                      <div className="mt-4 space-y-2.5 font-mono text-xs text-[var(--text-2)]">
                        <p>
                          <strong className="text-[var(--text)]">Sound synthesis:</strong> Web Audio clicks synthesized live, zero external audio assets.
                        </p>
                        <p>
                          <strong className="text-[var(--text)]">Shortcuts:</strong> Press <kbd>Ctrl+K</kbd> anywhere or hold <kbd>Alt</kbd> for CAD redlines.
                        </p>
                        <p>
                          <strong className="text-[var(--text)]">
                            Secrets found ({discoveredEggs.length}/{TOTAL_EASTER_EGGS}):
                          </strong>{" "}
                          {discoveredEggs.join(", ")}
                        </p>
                      </div>
                    </DialogContent>
                  </Dialog>
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2 pt-0.5 text-[11px] sm:justify-start">
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 text-[var(--text-2)] transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                >
                  {soundEnabled ? <Volume2 size={10} className="text-[var(--live)]" /> : <VolumeX size={10} />}
                  <span>sounds {soundEnabled ? "on" : "off"}</span>
                </button>

                <span className="num inline-flex items-center gap-1 text-[var(--text-3)]">
                  <Sparkles size={10} /> {discoveredEggs.length}/{TOTAL_EASTER_EGGS}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 880);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 text-[var(--text-2)] transition-colors hover:border-[var(--live)] hover:text-[var(--live)] ${FOCUS_RING}`}
                >
                  <ArrowUp size={10} />
                  <span>top</span>
                </button>
              </div>
            </div>

            {/* Right Link Columns: Site & Elsewhere (centered symmetry on mobile, clean grid on tablet/desktop) */}
            <div className="mx-auto grid w-full max-w-[290px] grid-cols-2 justify-items-center gap-8 text-center sm:col-span-6 sm:mx-0 sm:max-w-none sm:justify-items-start sm:text-left">
            <div>
              <span className="block text-[11px] font-medium text-[var(--text-3)]">
                Site
              </span>
              <ul className="mt-2 space-y-1.5 text-[12px]">
                <li>
                  <Link
                    href="/#work"
                    onClick={(e) => handleSiteHashClick(e, "#work")}
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    Work
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#craft"
                    onClick={(e) => handleSiteHashClick(e, "#craft")}
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    Craft
                  </Link>
                </li>
                <li>
                  <Link
                    href="/#about"
                    onClick={(e) => handleSiteHashClick(e, "#about")}
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    href="/resume"
                    prefetch={true}
                    className={`rounded text-[var(--text)] transition-colors hover:text-[var(--live)] ${FOCUS_RING}`}
                  >
                    Résumé
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ai"
                    prefetch={true}
                    className={`inline-flex items-center gap-1 rounded text-[var(--text)] transition-colors hover:text-[var(--live)] ${FOCUS_RING}`}
                  >
                    <span className="inline-block size-1.5 rounded-full bg-[var(--live)]" />
                    <span>AI Studio</span>
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      setAgentMode(!agentMode);
                      if (pathname !== "/") {
                        router.push("/");
                      }
                    }}
                    className={`inline-flex items-center gap-1 rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    <Bot size={10} />
                    <span>{agentMode ? "UI Mode" : "Agent .md"}</span>
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <span className="block text-[11px] font-medium text-[var(--text-3)]">
                Elsewhere
              </span>
              <ul className="mt-2 space-y-1.5 text-[12px]">
                <li>
                  <a
                    href={RESUME_DATA.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href={RESUME_DATA.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://motodock.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    MotoDock
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.apnasplit.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`rounded transition-colors hover:text-[var(--text)] ${FOCUS_RING}`}
                  >
                    ApnaSplit
                  </a>
                </li>
              </ul>
            </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
