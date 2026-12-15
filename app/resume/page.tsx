"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BookOpen, Check, Download, ExternalLink, Printer, RotateCw, X } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import LaserPrinterStage, { type PrinterPhase } from "@/components/LaserPrinterStage";
import ResumeA4Sheet from "@/components/ResumeA4Sheet";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { useSite } from "@/components/SiteContext";
import { RESUME_DATA } from "@/data/resume";
import {
  playPrinterComplete,
  playPrinterPowerUp,
  playPrinterStepTick,
  playTactileClick,
} from "@/lib/sound";

export default function ResumePage() {
  const { soundEnabled } = useSite();
  const prefersReducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<PrinterPhase>("powering");
  const [printRunKey, setPrintRunKey] = useState(0);
  const [readerOpen, setReaderOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const timersRef = useRef<number[]>([]);
  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const isPrinting = phase !== "done";
  const printDone = phase === "done";

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const triggerPrintSequence = useCallback(
    (withSound: boolean) => {
      clearScheduled();
      const canPlaySound = withSound && soundEnabledRef.current;

      if (prefersReducedMotion) {
        setPhase("done");
        setPrintRunKey((k) => k + 1);
        return;
      }

      if (canPlaySound) playPrinterPowerUp(true);

      setPhase("powering");
      setPrintRunKey((k) => k + 1);

      const schedule = (ms: number, fn: () => void) => {
        const id = window.setTimeout(fn, ms);
        timersRef.current.push(id);
      };

      // 0.45s wake -> steady 3.6s belt feed synchronized 1:1 top-in & bottom-out
      schedule(450, () => {
        setPhase("printing");
        if (withSound && soundEnabledRef.current) playPrinterStepTick(true, 0.15);
      });

      const rollerBeats = [
        [1050, 0.28],
        [1650, 0.44],
        [2250, 0.6],
        [2850, 0.76],
        [3450, 0.92],
      ] as const;

      for (const [atMs, ratio] of rollerBeats) {
        schedule(atMs, () => {
          if (withSound && soundEnabledRef.current) playPrinterStepTick(true, ratio);
        });
      }

      schedule(4100, () => {
        setPhase("done");
        if (withSound && soundEnabledRef.current) playPrinterComplete(true);
      });
    },
    [clearScheduled, prefersReducedMotion],
  );

  // Immediately power on the printer and start the slow Xerox roll as soon as /resume opens
  useEffect(() => {
    triggerPrintSequence(true);
    return () => {
      clearScheduled();
    };
  }, [clearScheduled, triggerPrintSequence]);

  const handleCopyEmail = async () => {
    playTactileClick(soundEnabled, 780);
    try {
      await navigator.clipboard.writeText(RESUME_DATA.email);
      setCopiedEmail(true);
      const id = window.setTimeout(() => setCopiedEmail(false), 2400);
      timersRef.current.push(id);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <>
      <a href="#main" className="skip-link print:hidden">
        Skip to résumé
      </a>
      <Header />

      {/* Interactive Portfolio-Themed Laser Printer Stage (hidden only during physical print) */}
      <main
        id="main"
        className="relative overflow-x-clip px-4 pb-20 pt-28 sm:px-6 sm:pt-32 print:hidden"
      >
        {/* Subtle Halftone & Crimson Stage Atmosphere Matching Hero / About */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-30"
          style={{
            background:
              "radial-gradient(ellipse 70% 55% at 50% 15%, rgba(122, 12, 16, 0.35), transparent 72%)",
          }}
        />

        {/* Kedar-inspired Corner Crop Brackets framing the Printer Stage */}
        <div
          aria-hidden="true"
          className="only-md-up pointer-events-none absolute inset-x-0 top-24 bottom-12 mx-auto max-w-[1040px] px-8"
        >
          <span className="absolute left-8 top-0 size-3.5 border-l border-t border-[var(--line-2)]" />
          <span className="absolute right-8 top-0 size-3.5 border-r border-t border-[var(--line-2)]" />
          <span className="absolute bottom-0 left-8 size-3.5 border-b border-l border-[var(--line-2)]" />
          <span className="absolute bottom-0 right-8 size-3.5 border-b border-r border-[var(--line-2)]" />
        </div>

        <div className="relative mx-auto flex max-w-[780px] flex-col items-center text-center">
          {/* Tilted Portfolio Crimson-Gold Tag with Stepped Emerald Status Square */}
          <motion.div
            initial={{ opacity: 0, y: 10, rotate: -3 }}
            animate={{ opacity: 1, y: 0, rotate: -1.5 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-md border border-[#f5dbb6]/35 bg-[#2c0507] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f5dbb6] shadow-[0_3px_0_rgba(122,12,16,0.45)] sm:text-[12px]"
          >
            <span aria-hidden="true" className="size-1.5 rounded-[1px] bg-[#3ccf65]" />
            <span>SYS · PRINT · RÉSUMÉ</span>
          </motion.div>

          {/* Editorial Portfolio Display Typography ("Selected work." / "Experience & stack." grammar) */}
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-[2.95rem] font-extrabold leading-[0.98] tracking-[-0.035em] sm:text-[4.65rem]"
          >
            <span className="text-[var(--text)]">Worth a page.</span>
            <br />
            <span className="text-[var(--text-3)]">Worth a </span>
            <span className="font-serif font-normal italic text-[var(--live)]">call.</span>
          </motion.h1>

          {/* Impact Summary + 3-Mode Prompt */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 max-w-[520px] text-pretty text-[15.5px] font-medium leading-[1.55] text-[var(--text-2)] sm:text-[17px]"
          >
            4+ years building AI products, MotoDock &amp; ApnaSplit: &lt;0.8ms Redis eval, 99.98% SLA.
            Read it here, print a copy for the hiring panel, or keep the PDF.
          </motion.p>
        </div>

        {/* Interactive Studio Laser Printer Unit + Real-Time Synced Paper Feed */}
        <LaserPrinterStage
          phase={phase}
          printRunKey={printRunKey}
          onPrintAgain={() => triggerPrintSequence(true)}
          onOpenReader={() => {
            playTactileClick(soundEnabled, 820);
            setReaderOpen(true);
          }}
        />

        {/* Three 3D Mechanical Hardware Keycap Actions */}
        <div className="mx-auto mt-3 flex max-w-[680px] flex-wrap items-center justify-center gap-3.5 px-2">
          <button
            type="button"
            disabled={isPrinting}
            onClick={() => triggerPrintSequence(true)}
            className="keycap keycap-go disabled:cursor-wait disabled:opacity-80"
          >
            <RotateCw size={13} className={isPrinting ? "animate-spin" : ""} />
            <span>
              {isPrinting ? "Printing..." : printDone ? "Print again" : "Print résumé"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playTactileClick(soundEnabled, 820);
              setReaderOpen(true);
            }}
            className="keycap keycap-bone"
          >
            <BookOpen size={13} />
            <span>Read it</span>
          </button>

          <a
            href={RESUME_DATA.resumePdf}
            download="Pratik_Sawant_Resume.pdf"
            onClick={() => playTactileClick(soundEnabled, 780)}
            className="keycap keycap-dark"
          >
            <Download size={13} />
            <span>Download PDF</span>
          </a>
        </div>

        {/* Frosted Contact Pill & A4 Spec Stamp */}
        <div className="mx-auto mt-10 flex max-w-[680px] flex-col items-center gap-3 text-center">
          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[var(--line-2)] bg-[var(--bg-elev)] px-4 py-2 text-[13.5px] font-medium text-[var(--text-2)] shadow-sm transition-colors hover:border-[var(--live)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)] sm:text-[15px]"
          >
            {copiedEmail ? (
              <>
                <Check size={14} className="text-[var(--live)]" />
                <span className="font-semibold text-[var(--live)]">
                  Copied {RESUME_DATA.email}
                </span>
              </>
            ) : (
              <>
                <span>Hiring a full-stack or AI engineer? Say hi at</span>
                <strong className="font-semibold text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4">
                  {RESUME_DATA.email} ↗
                </strong>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-3)]">
            <span className="w-full text-center sm:w-auto">2 PAGES · A4 · UPDATED 2026</span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="inline-flex items-center gap-3">
              <a
                href={RESUME_DATA.resumePdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)]"
              >
                <span>Open raw PDF</span>
                <ExternalLink size={10} />
              </a>
              <span aria-hidden="true">·</span>
              <Link
                href="/#work"
                className="underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)]"
              >
                Back to work
              </Link>
            </span>
          </div>
        </div>
      </main>

      {/* Full-Scale Selectable A4 Reader Modal with Studio Dark Matte Sticky Keycap Bar */}
      <Dialog open={readerOpen} onOpenChange={setReaderOpen}>
        <DialogContent className="max-h-[92dvh] max-w-[860px] overflow-hidden rounded-2xl border border-[#f5dbb6]/20 bg-[#11100f]/95 p-0 text-[#efebe4] backdrop-blur-md print:hidden">
          <DialogTitle className="sr-only">Pratik Sawant — Full A4 Résumé</DialogTitle>
          <DialogDescription className="sr-only">
            Selectable A4 HTML résumé reader with download and print controls.
          </DialogDescription>

          {/* Sticky Top Hardware Keycap Toolbar */}
          <div className="sticky top-0 z-20 flex flex-wrap items-center justify-center gap-2.5 border-b border-[#f5dbb6]/15 bg-[#161514]/95 px-4 py-3 backdrop-blur-md">
            <a
              href={RESUME_DATA.resumePdf}
              download="Pratik_Sawant_Resume.pdf"
              onClick={() => playTactileClick(soundEnabled, 780)}
              className="keycap keycap-go !h-10 !px-4 !text-[10.5px]"
            >
              <Download size={12} />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled, 720);
                window.print();
              }}
              className="keycap keycap-bone !h-10 !px-4 !text-[10.5px]"
            >
              <Printer size={12} />
              <span>Print</span>
            </button>

            <DialogClose asChild>
              <button
                type="button"
                onClick={() => playTactileClick(soundEnabled)}
                className="keycap keycap-dark !h-10 !px-4 !text-[10.5px]"
              >
                <X size={12} />
                <span>Close · Esc</span>
              </button>
            </DialogClose>
          </div>

          {/* Centered Scrollable Full A4 Sheet */}
          <div className="flex-1 overflow-y-auto px-3 py-6 sm:px-8 sm:py-8">
            <div className="mx-auto w-full max-w-[740px]">
              <ResumeA4Sheet variant="full" />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Clean Print-Only Output Sheet */}
      <div className="print-only-sheet">
        <ResumeA4Sheet variant="full" />
      </div>

      <Footer />
      <CommandPalette />
    </>
  );
}
