"use client";

import { useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import { playTactileClick } from "@/lib/sound";
import type { ShowcaseProjectId } from "./ProjectDrawerModal";

interface WorkRowSpec {
  id: Exclude<ShowcaseProjectId, null>;
  key: string;
  title: string;
  description: string;
  metric: string;
  imageSrc?: string;
  imageFocus?: string;
  previewBadge: string;
  previewEyebrow?: string;
  previewCode?: string;
}

const SELECTED_ROWS: WorkRowSpec[] = [
  {
    id: "motodock",
    key: "motodock",
    title: "MotoDock",
    description: "AI workshop OS automating Hinglish voice intake & billing",
    metric: "motodock.in · live",
    imageSrc: "/work/motodock.png",
    imageFocus: "object-top",
    previewBadge: "motodock.in",
  },
  {
    id: "apnasplit",
    key: "apnasplit",
    title: "ApnaSplit",
    description: "Offline Kotlin Android host synced to web UPI splits",
    metric: "apnasplit.com · live",
    imageSrc: "/work/apnasplit.png",
    imageFocus: "object-top",
    previewBadge: "apnasplit.com",
  },
  {
    id: "avanse",
    key: "avanse",
    title: "Avanse & Sampark AI",
    description: "Meta WhatsApp Flows & deterministic lead evaluation",
    metric: "<0.8ms Redis eval",
    imageSrc: "/work/avanse.png",
    imageFocus: "object-center",
    previewBadge: "Redis <0.8ms",
  },
  {
    id: "hafele-lg",
    key: "hafele-lg",
    title: "Häfele & LG systems",
    description: "Global chatbot SLA & atomic transaction locking",
    metric: "99.98% uptime · +40%",
    imageSrc: "/work/hafele-lg.png",
    imageFocus: "object-center",
    previewBadge: "99.98% SLA",
  },
];

const EXTRA_ARCHIVE_ROWS: WorkRowSpec[] = [
  {
    id: "whatsapp-chatbot",
    key: "whatsapp-chatbot",
    title: "WhatsApp Business Chatbot Platform",
    description: "Dynamic Meta Flow JSON screens & stateful retry recovery",
    metric: "Tech Sierra · 2022–23",
    previewBadge: "Meta Flow JSON",
    previewEyebrow: "flows/state-machine.ts",
    previewCode: `try {\n  return await withRetry(\n    () => api.fetchStep(id)\n  );\n} catch {\n  return fallback(ckpt);\n}`,
  },
  {
    id: "ecommerce",
    key: "ecommerce",
    title: "E-Commerce Web Application",
    description: "MERN marketplace, Razorpay webhooks & atomic stock locks",
    metric: "Full Stack · 2023",
    previewBadge: "MERN + Razorpay",
    previewEyebrow: "checkout/reserve-stock.ts",
    previewCode: `await Product.findOneAndUpdate(\n  { _id, stock: { $gte: q } },\n  { $inc: { stock: -q } },\n  { session, new: true }\n);`,
  },
];

function BrandTile({
  label,
  accent,
  glyph,
}: {
  label: string;
  accent: string;
  glyph: "sc" | "md" | "as" | "av" | "hf" | "lg" | "jx" | "ts";
}) {
  return (
    <div className="flex h-14 items-center justify-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--bg-elev)] px-3.5 text-[var(--text)] transition-colors hover:border-[var(--line-2)]">
      {glyph === "sc" && (
        <svg viewBox="0 0 20 20" className="size-4 shrink-0" style={{ color: accent }} fill="none">
          <circle cx="6" cy="10" r="3" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="14" cy="10" r="3" stroke="currentColor" strokeWidth="1.8" />
          <path d="M9 10h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )}
      {glyph === "md" && (
        <span
          className="flex size-4 shrink-0 items-center justify-center rounded text-[10px] font-black text-white"
          style={{ backgroundColor: accent }}
        >
          M
        </span>
      )}
      {glyph === "as" && (
        <span
          className="flex size-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black text-white"
          style={{ backgroundColor: accent }}
        >
          ₹
        </span>
      )}
      {glyph === "av" && (
        <span
          className="inline-block size-3 shrink-0 rotate-45 rounded-[2px]"
          style={{ backgroundColor: accent }}
        />
      )}
      {glyph === "hf" && (
        <span
          className="inline-block h-3.5 w-3.5 shrink-0 rounded-sm border-2"
          style={{ borderColor: accent }}
        />
      )}
      {glyph === "lg" && (
        <span
          className="flex size-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold text-white"
          style={{ backgroundColor: accent }}
        >
          LG
        </span>
      )}
      {glyph === "jx" && (
        <svg viewBox="0 0 20 20" className="size-4 shrink-0" style={{ color: accent }} fill="none">
          <path d="M4 5l12 10M16 5L4 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}
      {glyph === "ts" && (
        <span
          className="inline-block h-3.5 w-1.5 shrink-0 rounded-full"
          style={{ backgroundColor: accent }}
        />
      )}
      <span className="truncate font-display text-[13px] font-semibold tracking-tight text-[var(--text)]">
        {label}
      </span>
    </div>
  );
}

export default function WorkShowcase({
  onSelectProject,
}: {
  onSelectProject: (id: ShowcaseProjectId) => void;
}) {
  const { soundEnabled } = useSite();
  const [showMoreWork, setShowMoreWork] = useState(false);
  const [hoveredRow, setHoveredRow] = useState<WorkRowSpec | null>(null);

  const cursorX = useMotionValue(-300);
  const cursorY = useMotionValue(-300);
  const smoothX = useSpring(cursorX, { stiffness: 360, damping: 28, mass: 0.45 });
  const smoothY = useSpring(cursorY, { stiffness: 360, damping: 28, mass: 0.45 });

  const updatePointerPos = (e: MouseEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;
    const size = 216;
    const margin = 16;
    const rawX = e.clientX + 42;
    const rawY = e.clientY - size / 2 - 12;
    const clampedX = Math.min(window.innerWidth - size - margin, Math.max(margin, rawX));
    const clampedY = Math.min(window.innerHeight - size - margin, Math.max(margin, rawY));
    cursorX.set(clampedX);
    cursorY.set(clampedY);
  };

  const rowsToRender = showMoreWork
    ? [...SELECTED_ROWS, ...EXTRA_ARCHIVE_ROWS]
    : SELECTED_ROWS;

  return (
    <section
      id="work"
      className="scroll-mt-24 border-t border-[var(--line)] py-20 sm:py-28"
    >
      {/* Floating Cursor-Following Square Project Preview Popup */}
      <AnimatePresence>
        {hoveredRow && (
          <motion.div
            key={hoveredRow.key}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.88, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: -1 }}
            exit={{ opacity: 0, scale: 0.88, rotate: 1 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            style={{ x: smoothX, y: smoothY }}
            className="pointer-events-none fixed left-0 top-0 z-50 hidden size-[216px] overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] p-1.5 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.52)] md:block"
          >
            <div className="relative h-full w-full overflow-hidden rounded-[11px] bg-[var(--bg-sunk)]">
              {hoveredRow.imageSrc ? (
                <img
                  src={hoveredRow.imageSrc}
                  alt={hoveredRow.title}
                  className={`h-full w-full object-cover ${hoveredRow.imageFocus ?? "object-center"}`}
                />
              ) : (
                <div className="flex h-full w-full flex-col justify-between bg-[#141413] p-3 text-[#efebe4]">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="truncate font-mono text-[9.5px] text-[#bdb8ae]">
                      {hoveredRow.previewEyebrow ?? "architecture.ts"}
                    </span>
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#3ccf65]" />
                  </div>
                  <pre className="my-auto overflow-hidden font-mono text-[9.5px] leading-[1.45] text-[#6ee7b7]">
                    <code>{hoveredRow.previewCode}</code>
                  </pre>
                  <div className="h-7" />
                </div>
              )}
              <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-[#141413]/90 px-2.5 py-1.5 text-[10.5px] font-medium text-white shadow-md backdrop-blur-md">
                <span className="truncate font-semibold">{hoveredRow.previewBadge}</span>
                <span className="ml-2 shrink-0 text-[#3ccf65]">read ↗</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        {/* Heading: "Selected work." */}
        <h2 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] sm:text-[3.1rem]">
          <span className="text-[var(--text)]">Selected </span>
          <span className="text-[var(--text-3)]">work.</span>
        </h2>

        {/* Hairline Editorial Index Table with Square Hover Preview */}
        <div
          className="mt-12 divide-y divide-[var(--line)] border-y border-[var(--line)]"
          onMouseLeave={() => setHoveredRow(null)}
        >
          {rowsToRender.map((row) => (
            <button
              key={row.key}
              type="button"
              onMouseEnter={(e) => {
                updatePointerPos(e);
                setHoveredRow(row);
              }}
              onMouseMove={updatePointerPos}
              onClick={() => {
                playTactileClick(soundEnabled, 740);
                setHoveredRow(null);
                onSelectProject(row.id);
              }}
              className="group -mx-2 grid w-[calc(100%+1rem)] grid-cols-1 items-baseline gap-2 rounded-lg px-2 py-7 text-left transition-colors hover:bg-[var(--surface-elev-60)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)] sm:py-8 md:grid-cols-12 md:gap-6"
            >
              <span className="font-display text-2xl font-bold tracking-[-0.025em] text-[var(--text)] transition-colors group-hover:text-[var(--live)] sm:text-[1.95rem] md:col-span-4">
                {row.title}
              </span>

              <span className="text-[14.5px] leading-snug text-[var(--text-2)] md:col-span-5">
                {row.description}
              </span>

              <span className="num inline-flex items-center justify-start gap-1.5 font-sans text-[13px] font-semibold text-[var(--text)] md:col-span-3 md:justify-end">
                <span>{row.metric}</span>
                <ArrowUpRight
                  size={13}
                  className="text-[var(--text-3)] opacity-60 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--live)] group-hover:opacity-100"
                />
              </span>
            </button>
          ))}
        </div>

        {/* Clean "All work ->" Toggle */}
        <div className="mt-7">
          <button
            type="button"
            onClick={() => {
              playTactileClick(soundEnabled, 660);
              setShowMoreWork((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 rounded-sm text-[13.5px] font-medium text-[var(--text-2)] transition-colors hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
          >
            <span>{showMoreWork ? "Show fewer" : "All work"}</span>
            <ArrowRight size={13} />
          </button>
        </div>

        {/* "Engineered for" Sleek Dark Logo Tiles matching "Designed for" */}
        <div className="mt-16 flex flex-col gap-6 border-t border-[var(--line)] pt-12 md:flex-row md:items-start md:gap-10">
          <span className="w-32 shrink-0 text-xs text-[var(--text-3)] md:pt-3">
            Engineered for
          </span>

          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
            <BrandTile label="SmartConnect" accent="#3ccf65" glyph="sc" />
            <BrandTile label="MotoDock" accent="#ea580c" glyph="md" />
            <BrandTile label="ApnaSplit" accent="#0d7a5f" glyph="as" />
            <BrandTile label="Avanse" accent="#3b82f6" glyph="av" />
            <BrandTile label="Häfele" accent="#ef4444" glyph="hf" />
            <BrandTile label="LG" accent="#a50034" glyph="lg" />
            <BrandTile label="Jain Info X" accent="#eab308" glyph="jx" />
            <BrandTile label="Tech Sierra" accent="#8b5cf6" glyph="ts" />
          </div>
        </div>
      </div>
    </section>
  );
}
