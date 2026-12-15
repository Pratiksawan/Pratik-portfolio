"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import ResumeA4Sheet from "@/components/ResumeA4Sheet";

export type PrinterPhase = "powering" | "printing" | "done";

const PRINT_DURATION_SEC = 3.6;

export default function LaserPrinterStage({
  phase,
  printRunKey,
  onPrintAgain,
  onOpenReader,
}: {
  phase: PrinterPhase;
  printRunKey: number;
  onPrintAgain: () => void;
  onOpenReader: () => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const paperSlotRef = useRef<HTMLDivElement>(null);
  const [paperWidth, setPaperWidth] = useState(370);
  const [livePercent, setLivePercent] = useState(0);

  // Single continuous master MotionValue (0 -> 1) coupling top sheet entry, OLED bar, and bottom resume exit 1:1 in real time
  const feedProgress = useMotionValue(0);
  const isPowering = phase === "powering";
  const isPrinting = phase === "printing";
  const isDone = phase === "done";
  const isActive = !isDone;

  // Real-time coupled transforms (pure compositor translateY — zero layout shift, zero stepped pause)
  const topSheetY = useTransform(feedProgress, [0, 1], ["0%", "108%"]);
  const topSheetOpacity = useTransform(feedProgress, [0, 0.9, 1], [1, 1, 0]);
  const bottomSheetY = useTransform(feedProgress, [0, 1], ["-102%", "0%"]);
  const oledBarWidth = useTransform(feedProgress, [0, 1], ["6%", "100%"]);

  useEffect(() => {
    const el = paperSlotRef.current;
    if (!el) return;

    const update = () => {
      const next = el.getBoundingClientRect().width;
      if (next > 40) setPaperWidth(next);
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Synchronize integer OLED percentage readout cleanly with master MotionValue
  useEffect(() => {
    const unsubscribe = feedProgress.on("change", (latest) => {
      const pct = Math.min(100, Math.max(0, Math.round(latest * 100)));
      setLivePercent((prev) => (prev === pct ? prev : pct));
    });
    return unsubscribe;
  }, [feedProgress]);

  // Drive physical paper feed timeline when phase transitions
  useEffect(() => {
    if (prefersReducedMotion || isDone) {
      feedProgress.stop();
      feedProgress.set(1);
      setLivePercent(100);
      return;
    }

    if (isPowering) {
      feedProgress.stop();
      feedProgress.set(0);
      setLivePercent(0);
      return;
    }

    // Steady uniform mechanical belt-feed curve: constant feed velocity with whisper cushion at exit
    const controls = animate(feedProgress, 1, {
      duration: PRINT_DURATION_SEC,
      ease: [0.25, 0.25, 0.25, 1],
    });
    return () => controls.stop();
  }, [feedProgress, isDone, isPowering, prefersReducedMotion, printRunKey]);

  const scale = paperWidth / 794;
  const fullPaperHeight = Math.round(paperWidth * (1123 / 794));
  const bottomOverlapPx = paperWidth * 0.325;
  const spacerHeight = Math.max(120, Math.round(fullPaperHeight - bottomOverlapPx + 22));

  return (
    <div className="relative mx-auto mt-14 flex w-full max-w-[680px] flex-col items-center select-none sm:mt-16">
      {/* Subtle Studio Crimson-Gold Stage Glow Behind Real Printer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 h-[340px] rounded-full opacity-55 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(122,12,16,0.34) 0%, rgba(245,219,182,0.14) 55%, transparent 100%)",
        }}
      />

      {/* PRINTER UNIT + PIXEL-LOCKED REAL-TIME PAPER INPUT, POWER LED, OLED & OUTPUT TRAY */}
      <div className="relative w-full max-w-[660px] aspect-[986/575]">
        {/* Z-10: Base Photorealistic Printer Chassis */}
        <img
          src="/images/printer-chassis.png"
          alt="Compact matte charcoal desktop laser printer"
          draggable={false}
          className="pointer-events-none relative z-10 h-full w-full select-none object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.45)]"
        />

        {/* Z-15: Top Input A4 Sheet gliding straight DOWN into the intake chute in real time (1:1 synced) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[31.5%] top-[-14%] z-[15] h-[28.6%] w-[37%] overflow-hidden"
        >
          {/* Single active blank A4 sheet loaded for the current print job */}
          {!isDone && (
            <motion.div
              key={`load-in-${printRunKey}`}
              initial={
                printRunKey > 1 && !prefersReducedMotion
                  ? { y: "48%", opacity: 0.2 }
                  : { y: "0%", opacity: 1 }
              }
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-[3%] h-[97%] w-[92%]"
            >
              <motion.div
                style={{
                  y: topSheetY,
                  opacity: topSheetOpacity,
                  willChange: "transform, opacity",
                }}
                className="h-full w-full rounded-t-[2px] border border-[#ddd4c4] bg-gradient-to-b from-[#ffffff] via-[#faf5ec] to-[#ece3d5] shadow-[0_-4px_14px_rgba(0,0,0,0.16)]"
              >
                <div className="mx-3 mt-2.5 h-px bg-[#7a0c10]/12" />
                <div className="mx-3 mt-1.5 h-px bg-black/[0.05]" />
              </motion.div>
            </motion.div>
          )}
        </div>

        {/* Hidden ruler measuring exact paper column width (56% of printer container) */}
        <div
          ref={paperSlotRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-[22%] top-[68.8%] w-[56%]"
        />

        {/* Z-20: Printed Original A4 Résumé physically rolling DOWN out of the dark slot mouth */}
        <div
          className="pointer-events-none absolute top-[68.9%] z-20 overflow-hidden"
          style={{
            left: "calc(22% - 20px)",
            width: "calc(56% + 40px)",
            height: fullPaperHeight + 44,
            paddingLeft: 20,
            paddingRight: 20,
            paddingBottom: 44,
          }}
        >
          {/* Subtle internal slot light glow while sheet glides downward */}
          {!prefersReducedMotion && isPrinting && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.35, 0.78, 0.4] }}
              transition={{ repeat: Infinity, duration: 0.7, ease: "easeInOut" }}
              className="pointer-events-none absolute left-[20px] right-[20px] -top-1 z-30 h-3 rounded-full bg-gradient-to-r from-transparent via-[#f5dbb6]/70 to-transparent blur-[3px]"
            />
          )}

          {/* Physical moving paper card sliding cleanly downward via GPU translateY */}
          <motion.div
            key={`bottom-sheet-${printRunKey}`}
            style={{
              y: bottomSheetY,
              height: fullPaperHeight,
              willChange: "transform",
            }}
            className="pointer-events-auto relative w-full overflow-hidden rounded-b-[2px] border-x border-b border-black/15 bg-white shadow-[0_22px_40px_-10px_rgba(0,0,0,0.52)]"
          >
            <button
              type="button"
              onClick={onOpenReader}
              aria-label="Open full-scale résumé reader modal"
              className="group relative block h-full w-full cursor-zoom-in text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#f5dbb6]"
            >
              <div
                className="pointer-events-none origin-top-left"
                style={{
                  width: 794,
                  height: 1123,
                  transform: `scale(${scale})`,
                }}
              >
                <ResumeA4Sheet variant="miniature" />
              </div>

              {/* Inner cavity top overhang shadow anchoring sheet physically inside slot throat */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-black/65 via-black/20 to-transparent"
              />

              {/* Subtle bottom gradient + centered "▸ Click to read" champagne pill once done */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/35 via-black/10 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-100"
              />
              {isDone && (
                <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center px-2 sm:bottom-4">
                  <motion.span
                    initial={{ opacity: 0, y: 6, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.28 }}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#6b522e] bg-[#f5dbb6] px-3 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.11em] text-[#1a0506] shadow-[0_2px_0_#8d6e42,0_8px_18px_rgba(0,0,0,0.42)] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105 group-hover:bg-[#fae7cb] sm:px-3.5 sm:py-1.5 sm:text-[10.5px]"
                  >
                    <span>▸ Click to read · 2P</span>
                  </motion.span>
                </div>
              )}
            </button>
          </motion.div>
        </div>

        {/* Z-30: Upper Front Printer Chassis Mask (clips 14.5%..69.2%) overlapping both top & bottom slots */}
        <img
          src="/images/printer-chassis.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none absolute inset-0 z-30 h-full w-full select-none object-contain"
          style={{
            clipPath: "inset(14.5% 0% 30.8% 0%)",
          }}
        />

        {/* Z-35: Interactive Power Button & Live Glowing LED */}
        <button
          type="button"
          onClick={onPrintAgain}
          disabled={isActive}
          aria-label="Power on and print résumé"
          title="Reprint résumé"
          className="group absolute left-[8.6%] top-[30.5%] z-[35] flex size-[5.4%] min-h-[24px] min-w-[24px] items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5dbb6] disabled:cursor-wait"
        >
          <motion.span
            aria-hidden="true"
            animate={
              prefersReducedMotion
                ? undefined
                : isActive
                  ? { opacity: [0.4, 1, 0.4], scale: [0.92, 1.1, 0.92] }
                  : { opacity: 1, scale: 1 }
            }
            transition={{ repeat: Infinity, duration: 0.6 }}
            className={`size-2 rounded-full ring-2 ring-black/60 transition-colors sm:size-2.5 ${
              isPowering
                ? "bg-[#f59e0b] shadow-[0_0_12px_#f59e0b]"
                : "bg-[#3ccf65] shadow-[0_0_12px_#3ccf65]"
            }`}
          />
        </button>

        {/* Z-35: Frame-Accurate Glass OLED Display Window */}
        <div
          aria-live="polite"
          className="pointer-events-none absolute left-[70.4%] top-[30.2%] z-[35] flex h-[10.4%] w-[18.8%] flex-col justify-between overflow-hidden rounded-[4px] bg-[#090807]/85 px-1 py-0.5 font-mono text-[5.6px] leading-none tracking-wider text-[#f5dbb6] shadow-[inset_0_1px_6px_rgba(0,0,0,0.9)] min-[420px]:px-1.5 min-[420px]:py-1 min-[420px]:text-[6.8px] sm:px-2.5 sm:py-1.5 sm:text-[9px]"
          style={{
            transform: "perspective(500px) rotateX(9deg)",
          }}
        >
          <div className="flex items-center justify-between gap-1 whitespace-nowrap font-bold">
            <span
              className={`whitespace-nowrap ${
                isDone
                  ? "text-[#3ccf65]"
                  : isPowering
                    ? "text-[#f59e0b]"
                    : "text-[#f5dbb6]"
              }`}
            >
              {isPowering ? "READY..." : isPrinting ? "PRINTING" : "DONE ✓"}
            </span>
            <span className="num shrink-0 whitespace-nowrap tabular-nums text-[#3ccf65]">
              {isDone ? "2P A4" : `${livePercent}%`}
            </span>
          </div>

          <div className="h-[2.5px] w-full overflow-hidden rounded-full bg-white/10 sm:h-[3px]">
            <motion.div
              className={`h-full rounded-full ${
                isPowering ? "bg-[#f59e0b]" : "bg-[#3ccf65]"
              }`}
              style={{
                width: isPowering ? "6%" : oledBarWidth,
              }}
            />
          </div>
        </div>
      </div>

      {/* Fixed spacer locking bottom keycap bar safely below the fully extended sheet */}
      <div aria-hidden="true" style={{ height: spacerHeight }} />
    </div>
  );
}
