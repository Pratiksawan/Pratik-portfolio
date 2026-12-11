"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MousePointer2, Sparkles, X } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import { playTactileClick } from "@/lib/sound";

const CURSORS = [
  { name: "Pratik", color: "#3ccf65", x: "22%", y: "28%" },
  { name: "Gemini", color: "#60a5fa", x: "66%", y: "22%" },
  { name: "Zod", color: "#e07a5f", x: "72%", y: "64%" },
  { name: "Redis", color: "#f59e0b", x: "30%", y: "70%" },
];

export default function IntroSketchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { soundEnabled, unlockEgg } = useSite();
  const [step, setStep] = useState(0);
  const onCloseRef = useRef(onClose);
  const shipButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) {
      setStep(0);
      return;
    }
    unlockEgg("figma-sketch");
    const rafId = requestAnimationFrame(() => {
      shipButtonRef.current?.focus();
    });
    const t1 = setTimeout(() => setStep(1), 450);
    const t2 = setTimeout(() => setStep(2), 1150);
    const t3 = setTimeout(() => setStep(3), 1850);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, unlockEgg]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Sketching the intro wireframe sequence"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              onCloseRef.current();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#11100f]/95 p-4 text-[#efebe4] backdrop-blur-md print:hidden"
        >
          {/* Animated Multiplayer Cursors */}
          {CURSORS.map((c, idx) => (
            <motion.div
              key={c.name}
              aria-hidden="true"
              initial={{ opacity: 0, x: 0, y: 0 }}
              animate={{
                opacity: 1,
                x: step >= 2 ? (idx % 2 === 0 ? 18 : -16) : 0,
                y: step >= 1 ? (idx % 2 === 0 ? -12 : 14) : 0,
              }}
              transition={{ type: "spring", stiffness: 220, damping: 22, delay: idx * 0.08 }}
              style={{ left: c.x, top: c.y }}
              className="pointer-events-none fixed z-10 hidden sm:flex items-center gap-1"
            >
              <MousePointer2
                size={15}
                style={{ color: c.color, fill: c.color }}
              />
              <span
                style={{ backgroundColor: c.color }}
                className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold text-[#11100f]"
              >
                {c.name}
              </span>
            </motion.div>
          ))}

          {/* Centered Wireframe Spec Canvas */}
          <motion.div
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            className="relative w-full max-w-3xl rounded-2xl border border-dashed border-[#efebe4]/25 bg-[#1a1918] p-6 sm:p-10"
          >
            {/* Top Status Strip */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8b857c]">
              <span className="inline-flex items-center gap-2 text-[#efebe4]">
                <span className="size-2 rounded-full bg-[#3ccf65] animate-pulse" />
                <span>Sketching the portfolio canvas</span>
                <span className="num text-[#8b857c]">· 129 edits · 2.6s</span>
              </span>

              <div className="flex items-center gap-2">
                <button
                  ref={shipButtonRef}
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled, 820);
                    onCloseRef.current();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#efebe4] px-4 py-1.5 font-mono text-xs font-bold text-[#11100f] transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ccf65]"
                >
                  <Sparkles size={12} />
                  <span>Ship →</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCloseRef.current()}
                  aria-label="Close intro sketch"
                  className="rounded-full border border-white/15 p-1.5 text-[#bdb8ae] transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ccf65]"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Wireframe -> Rendered Morph */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border border-dashed border-[#3ccf65]/35 bg-[#3ccf65]/5 px-3 py-1.5 font-mono text-[10px] text-[#3ccf65]">
                <span>status pill · live emerald · pulse</span>
                <span>frame 01</span>
              </div>

              <div className="relative rounded-xl border border-[#60a5fa]/40 p-4">
                <span className="mb-2 inline-block font-mono text-[10px] text-[#60a5fa]">
                  Type h1 · Hanken Grotesk 56/1.04 · -0.035em
                </span>
                <p
                  className={`font-display text-2xl font-bold leading-tight transition-opacity duration-300 sm:text-4xl ${
                    step >= 1 ? "opacity-100" : "opacity-35"
                  }`}
                >
                  <span className="text-[#8b857c]">I started with MERN APIs.</span>{" "}
                  Now I ship AI products{" "}
                  <span className="underline decoration-dotted decoration-[#3ccf65] underline-offset-4">
                    in code.
                  </span>
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-dashed border-white/20 p-3 font-mono text-[11px] text-[#bdb8ae]">
                  <span className="block text-[10px] text-[#e07a5f]">
                    Motion stack · spring(260, 22)
                  </span>
                  Tilted 3-Card Deck · MotoDock / ApnaSplit / SmartConnect
                </div>
                <div className="rounded-xl border border-dashed border-white/20 p-3 font-mono text-[11px] text-[#bdb8ae]">
                  <span className="block text-[10px] text-[#3ccf65]">
                    Route /resume · 620px editorial column
                  </span>
                  Download PDF ↓ + Embedded Preview + Tabular Dates
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
