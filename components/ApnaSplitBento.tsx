"use client";

import { useRef, useState } from "react";
import confetti from "canvas-confetti";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Database,
  Globe,
  Layers,
  QrCode,
  Smartphone,
} from "lucide-react";
import { APNASPLIT_TRIP_STAGES } from "@/data/diagnostics";
import {
  MagneticWrap,
  PerspectiveMatte,
  Reveal,
  ScrollUnfoldFrame,
} from "./MotionPrimitives";

type ApnaTab = "split" | "architecture";

const APNASPLIT_LAYERS = [
  {
    layer: "Android Organiser",
    items: "Kotlin 2.2 · Jetpack Compose · Material 3 · Room SQLite 2.7 · ZXing QR",
  },
  {
    layer: "Web Guest SPA",
    items: "React 18 · TypeScript 5.6 · Vite 5.4 · Tailwind v4 · qrcode.react",
  },
  {
    layer: "Serverless & Auth",
    items:
      "Firebase Cloud Functions v2 (Node 22, asia-south1) · Firestore · Anonymous + Resend OTP",
  },
  {
    layer: "Testing & Hosting",
    items:
      "Vitest · Playwright · Robolectric · Firestore Rules Tests · Vercel + Cloudflare",
  },
];

function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function compactRoleLabel(role: string): string {
  return role
    .replace("Android Organiser", "Host · Android")
    .replace("Web Guest (Added via browser)", "Web Guest")
    .replace(" via UPI", "");
}

export default function ApnaSplitBento({
  recruiterMode,
  inModal = false,
}: {
  recruiterMode: boolean;
  inModal?: boolean;
}) {
  const [activeTab, setActiveTab] = useState<ApnaTab>("split");
  const [stageIdx, setStageIdx] = useState(2);
  const lastBurstRef = useRef(0);

  const stage = APNASPLIT_TRIP_STAGES[stageIdx];

  const handleSelectStage = (idx: number) => {
    setStageIdx(idx);
    if (APNASPLIT_TRIP_STAGES[idx]?.id === "settled") {
      const now = Date.now();
      if (now - lastBurstRef.current > 1500) {
        lastBurstRef.current = now;
        try {
          void confetti({
            particleCount: 28,
            spread: 55,
            origin: { y: 0.72 },
            colors: ["#1d4ed8", "#047857", "#60a5fa"],
            disableForReducedMotion: true,
          });
        } catch {
          // Ignore canvas errors in constrained contexts
        }
      }
    }
  };

  const sandboxWindow = (
    <div id="apnasplit-demo" className="studio-matte-emerald p-3 sm:p-4">
      <div className="studio-window flex flex-col overflow-hidden">
        {/* Window Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-[#f1efe9]/90 px-4 py-2.5">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e4e1d8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e4e1d8]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e4e1d8]" />
            </div>
            <span className="font-mono text-[11px] text-dim">
              apnasplit.com/trip/goa-26
            </span>
          </div>

          {!recruiterMode && (
            <div
              role="tablist"
              aria-label="ApnaSplit demo tabs"
              className="inline-flex rounded-lg border border-hairline bg-surface p-0.5 font-mono text-[10px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "split"}
                onClick={() => setActiveTab("split")}
                className={`relative rounded-md px-2.5 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563eb] ${
                  activeTab === "split"
                    ? "font-semibold text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {activeTab === "split" && (
                  <motion.span
                    layoutId="apnasplit-tab-pill"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                    className="absolute inset-0 rounded-md bg-ink shadow-sm"
                  />
                )}
                <span className="relative z-10">Live Trip Split</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "architecture"}
                onClick={() => setActiveTab("architecture")}
                className={`relative inline-flex items-center gap-1 rounded-md px-2.5 py-1 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#2563eb] ${
                  activeTab === "architecture"
                    ? "font-semibold text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {activeTab === "architecture" && (
                  <motion.span
                    layoutId="apnasplit-tab-pill"
                    transition={{
                      type: "spring",
                      stiffness: 400,
                      damping: 30,
                    }}
                    className="absolute inset-0 rounded-md bg-ink shadow-sm"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1">
                  <Layers size={11} />
                  <span>Android → Web Sync</span>
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5">
          {recruiterMode ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {APNASPLIT_LAYERS.map((entry) => (
                  <div
                    key={entry.layer}
                    className="rounded-xl border border-hairline bg-obsidian p-3.5"
                  >
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald">
                      {entry.layer}
                    </span>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {entry.items}
                    </p>
                  </div>
                ))}
              </div>
              <p className="font-mono text-[11px] text-dim">
                Summary view — interactive Goa trip split &amp; UPI QR settlement walkthrough available in interactive mode.
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              {activeTab === "split" ? (
                <motion.div
                  key="apna-split"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3.5"
                >
                  {/* Animated SVG Sync Data Stream */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-hairline bg-obsidian px-3 py-2 font-mono text-[10px]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <Smartphone size={11} className="text-emerald" />
                      Android Room SQLite
                    </span>
                    <svg
                      width="28"
                      height="8"
                      viewBox="0 0 28 8"
                      aria-hidden="true"
                      className="hidden sm:block"
                    >
                      <line
                        x1="0"
                        y1="4"
                        x2="28"
                        y2="4"
                        stroke="#1d4ed8"
                        strokeWidth="1.8"
                        className="svg-flow-dash"
                      />
                    </svg>
                    <span className="inline-flex items-center gap-1.5 font-medium text-signal">
                      <span className="h-1.5 w-1.5 rounded-full bg-signal animate-ping" />
                      Firestore onSnapshot
                    </span>
                    <svg
                      width="28"
                      height="8"
                      viewBox="0 0 28 8"
                      aria-hidden="true"
                      className="hidden sm:block"
                    >
                      <line
                        x1="0"
                        y1="4"
                        x2="28"
                        y2="4"
                        stroke="#047857"
                        strokeWidth="1.8"
                        className="svg-flow-dash"
                      />
                    </svg>
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <Globe size={11} className="text-emerald" />
                      Zero-Install Guest Web
                    </span>
                  </div>

                  {/* Stage Switcher with Sliding Pill */}
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {APNASPLIT_TRIP_STAGES.map((item, idx) => {
                      const active = idx === stageIdx;
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileTap={{ scale: 0.97 }}
                          onClick={() => handleSelectStage(idx)}
                          className={`relative rounded-lg border px-2.5 py-2 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563eb] ${
                            active
                              ? "border-ink text-white"
                              : "border-hairline bg-obsidian text-muted hover:border-[#141413]/40 hover:text-ink"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="apnasplit-step-pill"
                              transition={{
                                type: "spring",
                                stiffness: 380,
                                damping: 30,
                              }}
                              className="absolute inset-0 rounded-[7px] bg-ink shadow-sm"
                            />
                          )}
                          <div className="relative z-10">
                            <span
                              className={`block font-mono text-[9px] uppercase tracking-wider ${
                                active ? "text-white/75" : "text-dim"
                              }`}
                            >
                              Step 0{idx + 1}
                            </span>
                            <span className="mt-0.5 block text-xs font-semibold">
                              {item.label}
                            </span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Animated Expense Summary */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={stage.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-hairline bg-obsidian p-3.5">
                        <div>
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald">
                            GOA WEEKEND · 4 FRIENDS
                          </span>
                          <p className="mt-0.5 font-display text-sm font-bold text-ink">
                            {stage.expenseTitle}
                          </p>
                          <p className="font-mono text-[10px] text-dim">
                            {stage.addedAmountInr > 0
                              ? `Paid by ${stage.paidBy} · ${formatInr(stage.addedAmountInr)} · `
                              : ""}
                            {stage.splitRule}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="block font-mono text-[10px] uppercase text-dim">
                            Group Total
                          </span>
                          <strong className="font-display text-lg font-bold text-ink tabular-nums">
                            {formatInr(stage.groupSpendInr)}
                          </strong>
                          <span className="block font-mono text-[10px] font-semibold text-signal tabular-nums">
                            {formatInr(stage.perPersonShareInr)} / friend
                          </span>
                        </div>
                      </div>

                      {/* Friend Balances Grid (Clean, Zero Truncation) */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {stage.participants.map((person, i) => {
                          const netLabel =
                            person.netInr > 0
                              ? `Gets +${formatInr(person.netInr)}`
                              : person.netInr < 0
                                ? `Owes ${formatInr(Math.abs(person.netInr))}`
                                : "All Clear ✓";

                          const badgeClass =
                            person.netInr > 0
                              ? "border-[#0d7a5f]/25 bg-[#ecfdf3] text-emerald"
                              : person.netInr < 0
                                ? "border-[#b45309]/25 bg-[#fffbeb] text-[#b45309]"
                                : "border-[#2563eb]/25 bg-[#eef3ff] text-signal";

                          return (
                            <motion.div
                              key={person.name}
                              layout
                              initial={{ opacity: 0, scale: 0.98 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{
                                duration: 0.25,
                                delay: i * 0.04,
                              }}
                              className="flex flex-col gap-2 rounded-xl border border-hairline bg-white p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-2">
                                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-hairline bg-surface font-display text-xs font-bold text-ink">
                                    {person.initial}
                                  </span>
                                  <p className="truncate text-xs font-bold text-ink">
                                    {person.name}
                                  </p>
                                </div>
                                <span
                                  className={`inline-block shrink-0 whitespace-nowrap rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeClass}`}
                                >
                                  {netLabel}
                                </span>
                              </div>

                              <div className="flex items-center justify-between gap-2 border-t border-[#e5e2d9] pt-1.5 font-mono text-[10px] text-dim">
                                <span className="truncate">
                                  {compactRoleLabel(person.role)}
                                </span>
                                <span className="shrink-0 whitespace-nowrap font-medium">
                                  Paid {formatInr(person.paidInr)}
                                </span>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>

                      {stage.id === "settled" && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 24,
                          }}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2563eb]/25 bg-[#eef3ff] px-3.5 py-2.5 text-xs"
                        >
                          <span className="inline-flex items-center gap-2 font-medium text-ink">
                            <QrCode size={14} className="text-signal" />
                            One-tap UPI QR generated via{" "}
                            <code className="font-mono text-[11px] font-semibold text-signal">
                              qrcode.react
                            </code>{" "}
                            &amp;{" "}
                            <code className="font-mono text-[11px] font-semibold text-signal">
                              ZXing
                            </code>
                          </span>
                          <span className="whitespace-nowrap font-mono text-[10px] font-semibold text-emerald">
                            3 TRANSFERS SETTLED ALL 4
                          </span>
                        </motion.div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              ) : (
                <motion.div
                  key="apna-arch"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-3"
                >
                  <div className="rounded-xl border border-hairline bg-obsidian p-3.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-medium text-emerald">
                      <Smartphone size={13} />
                      <span>Android Organiser (Offline Room SQLite)</span>
                      <ArrowRight size={12} className="text-dim" />
                      <Database size={13} className="text-signal" />
                      <span>Firestore (asia-south1)</span>
                      <ArrowRight size={12} className="text-dim" />
                      <Globe size={13} />
                      <span>Browser Guest Portal</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {APNASPLIT_LAYERS.map((entry) => (
                      <div
                        key={entry.layer}
                        className="rounded-xl border border-hairline bg-obsidian p-3.5"
                      >
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald">
                          {entry.layer}
                        </span>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted">
                          {entry.items}
                        </p>
                      </div>
                    ))}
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
    <Reveal
      delay={0.05}
      className="grid grid-cols-1 items-start gap-8 rounded-3xl border border-white/15 bg-gradient-to-br from-[#062c22] via-[#0b3b2e] to-[#115342] p-5 text-white shadow-[0_24px_60px_-20px_rgba(6,44,34,0.3)] sm:p-8 lg:grid-cols-12 lg:gap-10"
    >
      {/* Left Interactive Window on Fresh Mint Matte (flat inside modal, scroll-unfolded inline) */}
      {inModal ? (
        <div className="light-sandbox-surface order-2 text-ink lg:order-1 lg:col-span-7">
          {sandboxWindow}
        </div>
      ) : (
        <ScrollUnfoldFrame className="light-sandbox-surface scroll-mt-24 order-2 text-ink lg:order-1 lg:col-span-7">
          <PerspectiveMatte className="h-full">
            {sandboxWindow}
          </PerspectiveMatte>
        </ScrollUnfoldFrame>
      )}

      {/* Right Narrative on Deep Botanical Pine Surface (urjasidutta style) */}
      <div className="order-1 flex flex-col justify-between lg:order-2 lg:col-span-5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-bright animate-pulse" />
              ANDROID + WEB · APNASPLIT.COM
            </span>
            <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#a7f3d0]">
              02 / CROSS-PLATFORM
            </span>
          </div>

          <h3 className="mt-4 font-display text-3xl font-bold tracking-tight text-white">
            ApnaSplit<span className="text-[#6ee7b7]">.</span>
          </h3>
          <p className="mt-1 font-mono text-xs font-medium text-[#a7f3d0]">
            One organiser starts on Android. Friends join from any browser.
          </p>

          <p className="mt-4 text-sm leading-relaxed text-white/80">
            A privacy-first group trip expense tracker engineered so the whole
            group never needs to install an app. The trip host creates shared
            groups offline-first on native Android, shares one link, and friends
            join immediately from any mobile browser to settle via UPI QR.
          </p>

          <ul className="mt-5 space-y-2.5 text-xs leading-relaxed text-white/90">
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#6ee7b7]"
              />
              <span>
                Native Kotlin 2.2 + Jetpack Compose + Material 3 Android app
                backed by offline-first Room SQLite 2.7
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#6ee7b7]"
              />
              <span>
                React 18 + TypeScript + Vite 5.4 + Tailwind v4 guest portal on
                Vercel with Cloudflare DNS
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2
                size={14}
                className="mt-0.5 shrink-0 text-[#6ee7b7]"
              />
              <span>
                Firebase Cloud Functions v2 (Node 22, asia-south1), Firestore
                real-time rules, Anonymous guest auth &amp; Resend OTP
              </span>
            </li>
          </ul>

          {/* Marginalia Sticky Note (kadankapoor.com craft) */}
          <div className="mt-4 inline-block rotate-1 rounded-lg border border-[#fde68a]/40 bg-[#fef3c7] px-3 py-1.5 font-hand text-base leading-tight text-[#78350f] shadow-sm">
            One organiser starts offline in Room SQLite — zero app install for friends!
          </div>
        </div>

        <div className="mt-6 border-t border-white/15 pt-5">
          <div className="flex flex-wrap gap-1.5">
            {[
              "Kotlin 2.2",
              "Jetpack Compose",
              "Room SQLite",
              "React 18",
              "TypeScript 5.6",
              "Vite 5.4",
              "Firebase Functions v2",
              "Firestore",
            ].map((tech) => (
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
                href="https://www.apnasplit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#141413] shadow-md transition-colors hover:bg-[#edf7f2] hover:text-[#047857] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ccf65]"
              >
                <span>Open apnasplit.com</span>
                <ArrowUpRight size={14} />
              </a>
            </MagneticWrap>
            <span className="font-mono text-[11px] text-[#a7f3d0]">
              Vitest · Playwright · Robolectric
            </span>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
