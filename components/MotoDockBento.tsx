"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  Bike,
  Calculator,
  CarFront,
  CheckCircle2,
  Cpu,
  Loader2,
  Lock,
  Play,
  ShieldCheck,
} from "lucide-react";
import { DIAGNOSTIC_CASES } from "@/data/diagnostics";
import {
  MagneticWrap,
  PerspectiveMatte,
  Reveal,
  ScrollUnfoldFrame,
  SpringCurrency,
} from "./MotionPrimitives";

type MotoTab = "diagnostics" | "roi" | "architecture";

const MOTODOCK_STACK = [
  "Node.js",
  "TypeScript",
  "React",
  "Prisma",
  "PostgreSQL / SQL Server",
  "Google Gemini",
  "Docker",
  "Vercel + Render",
];

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function MotoDockBento({
  recruiterMode,
  inModal = false,
}: {
  recruiterMode: boolean;
  inModal?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<MotoTab>("diagnostics");
  const [caseIndex, setCaseIndex] = useState(0);
  const [isParsing, setIsParsing] = useState(false);
  const [parsedCaseId, setParsedCaseId] = useState<string>("case-creta");
  const [parseRunKey, setParseRunKey] = useState(0);
  const [vehiclesPerMonth, setVehiclesPerMonth] = useState(150);
  const [avgBillInr, setAvgBillInr] = useState(3500);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentCase = DIAGNOSTIC_CASES[caseIndex];
  const hasParsedCurrent = parsedCaseId === currentCase.id;

  const hoursSaved = Math.round(vehiclesPerMonth * 0.3);
  const leakageSaved = Math.round(vehiclesPerMonth * avgBillInr * 0.054);
  const annualBoost = leakageSaved * 12 + hoursSaved * 400 * 12;

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectCase = (index: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsParsing(false);
    setCaseIndex(index);
    setParsedCaseId(DIAGNOSTIC_CASES[index].id);
    setParseRunKey((k) => k + 1);
  };

  const handleRunDiagnostics = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setIsParsing(true);
    timerRef.current = setTimeout(() => {
      setIsParsing(false);
      setParsedCaseId(currentCase.id);
      setParseRunKey((k) => k + 1);
    }, 680);
  };

  const sandboxWindow = (
    <div className="studio-matte p-3 sm:p-4">
      <div className="studio-window flex flex-col overflow-hidden">
        {/* Browser Top Chrome */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-[#f1efe9]/90 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e4e1d8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e4e1d8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e4e1d8]" />
            </div>
            <span className="font-mono text-[11px] text-dim">
              app.motodock.in/bay/ai-intake
            </span>
          </div>

          {!recruiterMode && (
            <div
              role="tablist"
              aria-label="MotoDock sandbox tabs"
              className="inline-flex rounded-lg border border-hairline bg-surface p-0.5 font-mono text-[10px]"
            >
              {(
                [
                  { id: "diagnostics", label: "AI Diagnostics" },
                  { id: "roi", label: "ROI Calc", icon: Calculator },
                  { id: "architecture", label: "Locks", icon: Lock },
                ] as const
              ).map((tab) => {
                const selected = activeTab === tab.id;
                const Icon = "icon" in tab ? tab.icon : null;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563eb] ${
                      selected
                        ? "font-semibold text-white"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="motodock-tab-pill"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-md bg-ink shadow-sm"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      {Icon && <Icon size={11} />}
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Animated Tab Body */}
        <div className="p-4 sm:p-5">
          {recruiterMode ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-hairline bg-obsidian p-3.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-signal">
                    SCALE &amp; TENANCY
                  </span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    5-Role RBAC &amp; Atomic Sequences
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Serialized DB sequences prevent duplicate job-card and
                    GST invoice collisions across concurrent bays.
                  </p>
                </div>
                <div className="rounded-xl border border-hairline bg-obsidian p-3.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald">
                    GEMINI AI GUARDRAILS
                  </span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    Hinglish → Verified JSON BOM
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    Zod validation rejects malformed model outputs and serves
                    deterministic cached estimates seamlessly.
                  </p>
                </div>
              </div>
              <p className="font-mono text-[11px] text-dim">
                Summary view — interactive Hinglish diagnostics &amp; workshop ROI simulator available in interactive mode.
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "diagnostics" ? (
                <motion.div
                  key="tab-diagnostics"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3.5"
                >
                  {/* Vehicle Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {DIAGNOSTIC_CASES.map((item, idx) => {
                        const selected = idx === caseIndex;
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleSelectCase(idx)}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] ${
                              selected
                                ? "border-signal bg-[#eef3ff] text-signal"
                                : "border-hairline bg-obsidian text-muted hover:border-[#141413]/40 hover:text-ink"
                            }`}
                          >
                            {item.mode === "bike" ? (
                              <Bike size={12} />
                            ) : (
                              <CarFront size={12} />
                            )}
                            <span>{item.regNo}</span>
                          </motion.button>
                        );
                      })}
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium text-emerald">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-bright animate-ping" />
                      {currentCase.latency}
                    </span>
                  </div>

                  {/* Hinglish Voice Note with Live Scanning Shimmer (Instant swap, no blank flash) */}
                  <motion.div
                    key={currentCase.id}
                    initial={{ opacity: 0.55, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.16 }}
                    className={`relative overflow-hidden rounded-xl border border-hairline bg-obsidian p-3.5 ${
                      isParsing ? "scan-shimmer" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display text-sm font-bold text-ink">
                          {currentCase.vehicle}
                        </p>
                        <p className="font-mono text-[10px] text-dim">
                          {currentCase.dialect}
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap rounded-md border border-[#0d7a5f]/25 bg-[#ecfdf3] px-2 py-0.5 font-mono text-[10px] font-medium text-emerald">
                        {currentCase.paymentBadge}
                      </span>
                    </div>

                    <div className="mt-2.5 rounded-lg border border-hairline bg-white px-3 py-2.5 font-mono text-xs leading-relaxed text-ink">
                      <span className="mr-2 text-dim">&gt;</span>&ldquo;
                      {currentCase.complaint}&rdquo;
                    </div>

                    {currentCase.stockAlert && (
                      <motion.div
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-2 flex items-center gap-1.5 rounded-md border border-[#b45309]/25 bg-[#fffbeb] px-2.5 py-1 font-mono text-[10px] font-medium text-[#b45309]"
                      >
                        <AlertTriangle size={12} />
                        <span>{currentCase.stockAlert}</span>
                      </motion.div>
                    )}

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-dim">
                        Est. Labor: {currentCase.estimated_labor_hours}h ·
                        Schema Enforced
                      </span>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.95 }}
                        onClick={handleRunDiagnostics}
                        disabled={isParsing}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3 py-1.5 font-mono text-[11px] font-semibold text-white transition-colors hover:bg-signal focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] disabled:opacity-75"
                      >
                        {isParsing ? (
                          <>
                            <Loader2 size={12} className="animate-spin" />
                            <span>Parsing...</span>
                          </>
                        ) : (
                          <>
                            <Play size={11} />
                            <span>Run Gemini + Zod</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>

                  {/* Verified Repair & Progressively Animated Confidence Bars */}
                  {hasParsedCurrent && (
                    <motion.div
                      key={`${currentCase.id}-${parseRunKey}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28 }}
                      className="rounded-xl border border-hairline bg-white p-3.5"
                    >
                      <div className="mb-2.5 flex items-center justify-between border-b border-hairline pb-2">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-dim">
                          VERIFIED REPAIR &amp; PARTS BOM
                        </span>
                        <span className="font-mono text-xs font-bold text-ink">
                          Total:{" "}
                          <span className="text-signal">
                            {formatInr(currentCase.deterministic_total_inr)}
                          </span>
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div className="space-y-2">
                          {currentCase.predictions.map((pred, i) => {
                            const pct = Math.round(pred.confidence * 100);
                            return (
                              <div
                                key={pred.component}
                                className="rounded-lg border border-hairline bg-obsidian p-2.5"
                              >
                                <div className="flex items-center justify-between text-xs font-semibold text-ink">
                                  <span className="truncate pr-2">
                                    {pred.component}
                                  </span>
                                  <span className="shrink-0 font-mono text-[11px] text-signal">
                                    {pct}%
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-muted">
                                  {pred.fault}
                                </p>
                                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-hairline">
                                  <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{
                                      duration: 0.65,
                                      delay: 0.08 * i,
                                      ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="h-full rounded-full bg-signal"
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="space-y-2">
                          {currentCase.bom.map((item, i) => (
                            <motion.div
                              key={item.sku}
                              initial={{ opacity: 0, x: 6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{
                                duration: 0.3,
                                delay: 0.08 * (i + 1),
                              }}
                              className="flex items-center justify-between gap-2 rounded-lg border border-hairline bg-obsidian p-2.5"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-ink">
                                  {item.desc}
                                </p>
                                <p className="font-mono text-[10px] text-dim">
                                  {item.sku} × {item.qty}
                                </p>
                              </div>
                              <span className="shrink-0 font-mono text-xs font-semibold text-ink">
                                {formatInr(item.unit_cost_inr)}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              ) : activeTab === "roi" ? (
                <motion.div
                  key="tab-roi"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="rounded-xl border border-hairline bg-obsidian p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-signal">
                        WORKSHOP PROFIT SIMULATOR
                      </span>
                      <span className="font-mono text-[10px] text-dim">
                        CAR + 2-WHEELER BAYS
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted">
                            Vehicles / Month
                          </span>
                          <span className="font-mono font-bold text-ink tabular-nums">
                            {vehiclesPerMonth}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={30}
                          max={500}
                          step={10}
                          value={vehiclesPerMonth}
                          onChange={(e) =>
                            setVehiclesPerMonth(Number(e.target.value))
                          }
                          aria-label="Vehicles serviced per month"
                          className="studio-slider mt-2.5 w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs font-medium">
                          <span className="text-muted">
                            Avg Invoice Value
                          </span>
                          <span className="font-mono font-bold text-ink tabular-nums">
                            {formatInr(avgBillInr)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={1000}
                          max={12000}
                          step={500}
                          value={avgBillInr}
                          onChange={(e) =>
                            setAvgBillInr(Number(e.target.value))
                          }
                          aria-label="Average ticket value in INR"
                          className="studio-slider mt-2.5 w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-hairline bg-obsidian p-3.5">
                      <span className="font-mono text-[10px] uppercase text-dim">
                        TIME SAVED / MO
                      </span>
                      <strong className="mt-1.5 block font-display text-2xl font-bold text-ink tabular-nums">
                        {hoursSaved} hrs
                      </strong>
                      <span className="text-[11px] text-muted">
                        Digital job card intake
                      </span>
                    </div>

                    <div className="rounded-xl border border-hairline bg-obsidian p-3.5">
                      <span className="font-mono text-[10px] uppercase text-dim">
                        LEAKAGE STOPPED
                      </span>
                      <strong className="mt-1.5 block font-display text-2xl font-bold text-signal">
                        <SpringCurrency amount={leakageSaved} />
                      </strong>
                      <span className="text-[11px] text-muted">
                        Zero unbilled spare parts
                      </span>
                    </div>

                    <div className="rounded-xl border border-[#0d7a5f]/25 bg-[#ecfdf3] p-3.5">
                      <span className="font-mono text-[10px] uppercase text-emerald">
                        ANNUAL PROFIT LIFT
                      </span>
                      <strong className="mt-1.5 block font-display text-2xl font-bold text-emerald">
                        <SpringCurrency amount={annualBoost} />
                      </strong>
                      <span className="text-[11px] text-[#0d7a5f]">
                        Verified workshop ROI
                      </span>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="tab-architecture"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <div className="rounded-xl border border-hairline bg-obsidian p-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-signal">
                      <Lock size={13} />
                      <span>Collision-Safe Atomic Numbering</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      Prisma serializable transactions guarantee monotonic
                      job-card &amp; GST invoice numbers per tenant even
                      when multiple service advisors submit simultaneously.
                    </p>
                  </div>

                  <div className="rounded-xl border border-hairline bg-obsidian p-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-emerald">
                      <Cpu size={13} />
                      <span>Zod Schema &amp; Cached AI Fallbacks</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      Every Google Gemini payload passes runtime Zod schema
                      guards; malformed completions or latency spikes fall
                      back to cached lookup suggestions automatically.
                    </p>
                  </div>

                  <div className="rounded-xl border border-hairline bg-obsidian p-4">
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold text-ink">
                      <ShieldCheck size={13} className="text-signal" />
                      <span>5-Role RBAC + Tenant Scoping</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">
                      Workshop Owners, Managers, Advisors, Technicians, and
                      Cashiers remain strictly scoped to their tenant
                      database context and permitted invoice mutations.
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <Reveal className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-white/15 bg-gradient-to-br from-[#0f172a] via-[#172554] to-[#1e3a8a] p-5 text-white shadow-[0_24px_60px_-20px_rgba(15,23,42,0.28)] sm:p-8 lg:grid-cols-12 lg:gap-10">
      {/* Left Narrative on Deep Midnight Cobalt Surface (urjasidutta style contrast) */}
      <div className="flex flex-col justify-between lg:col-span-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-bright animate-pulse" />
              LIVE SAAS · MOTODOCK.IN
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#bfdbfe]">
              01 / SOLO ARCHITECTED
            </span>
          </div>

          <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
            MotoDock<span className="text-[#60a5fa]">.</span>
          </h3>
          <p className="mt-1 font-mono text-xs font-medium text-[#bfdbfe]">
            AI-Powered Auto Workshop &amp; Garage Operating System
          </p>

          <p className="mt-4 text-sm leading-relaxed text-white/80">
            Multi-tenant B2B SaaS running Indian car &amp; bike garages—digitizing
            3-click job cards, live parts inventory &amp; reorder alerts, GST
            PDF invoices, dynamic UPI QR collection, and Gemini AI Hinglish
            diagnostics across Starter (₹499), Pro (₹1,499), and Growth AI
            (₹2,999) plans.
          </p>

          <ul className="mt-5 space-y-2.5 text-xs leading-relaxed text-white/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#60a5fa]"
              />
              <span>
                Gemini Hinglish complaint summarization bounded by Zod schemas
                &amp; deterministic fallback caches
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#60a5fa]"
              />
              <span>
                5-role RBAC, tenant isolation, and collision-safe atomic job
                card numbering under concurrent bays
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#60a5fa]"
              />
              <span>
                1-click GST invoice generation (0%/18%), signatures, and UPI QR
                dues reconciliation
              </span>
            </li>
          </ul>

          {/* Marginalia Sticky Note (kadankapoor.com craft) */}
          <div className="mt-4 inline-block -rotate-1 rounded-lg border border-[#fde68a]/40 bg-[#fef3c7] px-3 py-1.5 font-hand text-base leading-tight text-[#78350f] shadow-sm">
            Note: Zod fallback catches malformed Gemini JSON before any bay BOM saves.
          </div>
        </div>

        <div className="mt-6 border-t border-white/15 pt-5">
          <div className="flex flex-wrap gap-1.5">
            {MOTODOCK_STACK.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/15 bg-white/[0.08] px-2.5 py-0.5 font-mono text-[10px] font-medium text-white/90 transition-colors hover:bg-white/15"
              >
                {tech}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <MagneticWrap>
              <a
                href="https://motodock.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#141413] shadow-md transition-colors hover:bg-[#eef3ff] hover:text-[#1d4ed8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ccf65]"
              >
                <span>Open motodock.in</span>
                <ArrowUpRight size={14} />
              </a>
            </MagneticWrap>
            <span className="font-mono text-[11px] text-[#93c5fd]">
              Prisma · Docker · CI/CD
            </span>
          </div>
        </div>
      </div>

      {/* Right Interactive Window on Periwinkle Matte (flat inside modal, scroll-unfolded inline) */}
      {inModal ? (
        <div className="light-sandbox-surface text-ink lg:col-span-7">
          {sandboxWindow}
        </div>
      ) : (
        <ScrollUnfoldFrame className="light-sandbox-surface text-ink lg:col-span-7">
          <PerspectiveMatte className="h-full">
            {sandboxWindow}
          </PerspectiveMatte>
        </ScrollUnfoldFrame>
      )}
    </Reveal>
  );
}
