"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, RotateCcw, ShieldAlert } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import { playTactileClick } from "@/lib/sound";
import type { ShowcaseProjectId } from "./ProjectDrawerModal";

export default function HowIWorkSection({
  onReplaySketch,
  onSelectProject,
}: {
  onReplaySketch: () => void;
  onSelectProject?: (id: ShowcaseProjectId) => void;
}) {
  const { soundEnabled } = useSite();

  // Interactive Redis simulator inside Quadrant 3
  const [cacheMode, setCacheMode] = useState<"cold-db" | "redis-hot">("redis-hot");
  const [leadBurstCount, setLeadBurstCount] = useState(142);

  // Interactive Mutex simulator inside Quadrant 4
  const [mutexEnabled, setMutexEnabled] = useState(true);
  const [sequenceTick, setSequenceTick] = useState(2048);
  const [collisionNote, setCollisionNote] = useState("JD-2048 · 0 collisions");

  const latencyBars =
    cacheMode === "redis-hot"
      ? [0.6, 0.72, 0.65, 0.78, 0.68, 0.74, 0.62, 0.71]
      : [38, 44, 49, 41, 53, 46, 51, 43];

  const toggleMutexTest = () => {
    const nextMutex = !mutexEnabled;
    playTactileClick(soundEnabled, nextMutex ? 760 : 340);
    setMutexEnabled(nextMutex);
    const nextSeq = sequenceTick + 1;
    setSequenceTick(nextSeq);
    setCollisionNote(
      nextMutex
        ? `JD-${nextSeq} · Serializable OK`
        : `JD-${nextSeq} DUP · Collision!`
    );
  };

  return (
    <section
      id="craft"
      className="scroll-mt-24 border-t border-[var(--line)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        {/* Hairline 2x2 Crosshair Grid matching amajaying.com exact structure */}
        <div className="divide-y divide-[var(--line)]">
          {/* Row 1: Q1 & Q2 */}
          <div className="grid grid-cols-1 divide-y divide-[var(--line)] md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Quadrant 1: Build it first. Guardrail later. */}
            <div className="pb-12 md:pr-10">
              <div className="relative flex h-[200px] items-center justify-between gap-2 overflow-hidden rounded-lg border border-[var(--line)] bg-[#191816] p-3.5">
                {/* Left v1 Card */}
                <div className="relative flex h-full flex-1 flex-col justify-between rounded-md bg-white p-3 text-[#141413] shadow-sm">
                  <div className="flex items-center justify-between font-mono text-[8.5px] text-[#6d685e]">
                    <span>RAW AI JSON</span>
                    <span>untyped</span>
                  </div>
                  <div className="space-y-1 font-mono text-[9px] text-[#56524a]">
                    <div className="rounded bg-[#f4f1ea] px-2 py-1">
                      &ldquo;front brake awaz...&rdquo;
                    </div>
                    <div className="rounded bg-[#fef2f2] px-2 py-1 text-[#b91c1c]">
                      qty: &quot;two?&quot; · no GST
                    </div>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-[#141413] px-2.5 py-0.5 font-mono text-[9px] font-medium text-white">
                    v1 · shipped fast
                  </span>
                </div>

                <span className="shrink-0 font-mono text-xs text-[#8b857c]">→</span>

                {/* Right Zod Locked Card */}
                <div className="relative flex h-full flex-1 flex-col justify-between rounded-md bg-white p-3 text-[#141413] shadow-sm">
                  <div className="flex items-center justify-between font-mono text-[8.5px] text-[#0d7a5f]">
                    <span className="font-semibold">MOTODOCK BOM</span>
                    <span>5-Role RBAC</span>
                  </div>
                  <div className="space-y-1 font-mono text-[9px]">
                    <div className="flex justify-between rounded bg-[#f4f1ea] px-2 py-1 text-[#141413]">
                      <span>Brake Pad</span>
                      <strong>₹4,350</strong>
                    </div>
                    <div className="rounded bg-[#ecfdf3] px-2 py-1 text-[#0d7a5f]">
                      GST + UPI QR verified ✓
                    </div>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-[#17823a] px-2.5 py-0.5 font-mono text-[9px] font-semibold text-white">
                    now · zod locked
                  </span>
                </div>
              </div>

              <h3 className="mt-7 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--text)]">
                Build it first.
                <br />
                Guardrail later.
              </h3>

              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--text-2)]">
                Ship something real first. Do the strict schema, billing invariant, and CI guardrail work once it has earned it.
              </p>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled, 740);
                  onSelectProject?.("motodock");
                }}
                className="mt-4 rounded-sm text-left text-[13.5px] text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--live)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                MotoDock shipped across garages by validating BOMs before complex ERP flows →
              </button>
            </div>

            {/* Quadrant 2: My canvas is code now. */}
            <div className="pt-12 pb-12 md:pt-0 md:pl-10">
              <div className="grid h-[200px] grid-cols-2 overflow-hidden rounded-lg border border-[var(--line)]">
                {/* Dark Code Pane */}
                <div className="flex flex-col justify-center bg-[#0d0d0c] p-4 font-mono text-[11px] leading-relaxed text-[#d4d4d8]">
                  <div>
                    <span className="text-[#facc15]">&lt;VoiceIntake</span>
                  </div>
                  <div className="pl-3">
                    <span className="text-[#a1a1aa]">attach=</span>
                    <span className="text-[#4ade80]">&quot;hinglish&quot;</span>
                  </div>
                  <div className="pl-3">
                    <span className="text-[#a1a1aa]">zodSchema</span>
                    <span className="inline-block h-3.5 w-1.5 translate-y-0.5 animate-pulse bg-[#efebe4]" />
                  </div>
                  <div>
                    <span className="text-[#facc15]">/&gt;</span>
                  </div>
                </div>

                {/* Light Live UI Preview Pane */}
                <div className="flex flex-col justify-between bg-[#f8f7f4] p-3 text-[#141413]">
                  <div className="space-y-1">
                    <div className="rounded border border-black/10 bg-white px-2.5 py-1.5 text-[10px] font-medium shadow-sm">
                      Upload Audio / Prompt
                    </div>
                    <div className="rounded border border-black/10 bg-white px-2.5 py-1.5 text-[10px] text-[#56524a]">
                      Generate Zod BOM Schema
                    </div>
                    <div className="rounded border border-black/10 bg-white px-2.5 py-1.5 text-[10px] text-[#56524a]">
                      Emit GST Invoice &amp; QR
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-black/10 pt-1.5 font-mono text-[9px] text-[#6d685e]">
                    <span>+ TypeScript 5</span>
                    <span className="font-semibold text-[#18181b]">98ms</span>
                  </div>
                </div>
              </div>

              <h3 className="mt-7 flex items-center gap-2 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--text)]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 18 18"
                  className="size-4 shrink-0 text-[#3b82f6]"
                  fill="currentColor"
                >
                  <path d="M2.5 2.5L15 7.5l-5.5 2L7.5 15 2.5 2.5z" />
                </svg>
                <span>My canvas is code now.</span>
              </h3>

              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--text-2)]">
                I start in TypeScript and ship it. Wireframes only when a flow needs alignment.
              </p>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled, 800);
                  onReplaySketch();
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-sm text-left text-[13.5px] text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--live)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                <span>This page is built in code too: watch the agents build it again</span>
                <RotateCcw size={12} />
              </button>
            </div>
          </div>

          {/* Row 2: Q3 & Q4 */}
          <div className="grid grid-cols-1 divide-y divide-[var(--line)] md:grid-cols-2 md:divide-x md:divide-y-0">
            {/* Quadrant 3: Latency is a design material. */}
            <div className="pt-12 pb-12 md:pb-0 md:pr-10">
              <div className="relative flex h-[200px] flex-col justify-between overflow-hidden rounded-lg border border-[var(--line)] bg-[#f8f7f4] p-4 text-[#141413]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[9.5px] font-semibold text-[#56524a]">
                    avanse.sampark · redis guard
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-pressed={cacheMode === "redis-hot"}
                      onClick={() => {
                        const next = cacheMode === "redis-hot" ? "cold-db" : "redis-hot";
                        playTactileClick(soundEnabled, next === "redis-hot" ? 780 : 380);
                        setCacheMode(next);
                        setLeadBurstCount((n) => n + 50);
                      }}
                      className="rounded-full bg-[#141413] px-2.5 py-0.5 font-mono text-[9px] font-semibold text-white transition-opacity hover:opacity-85 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#137333]"
                    >
                      {cacheMode === "redis-hot" ? "Redis 0.72ms ↻" : "Cold CRM 45.6ms ↻"}
                    </button>
                  </div>
                </div>

                {/* Live Latency Distribution Bars */}
                <div className="grid grid-cols-12 items-end gap-2.5 sm:gap-3">
                  <div className="col-span-5 rounded-lg border border-black/10 bg-white p-2.5 text-center shadow-sm sm:col-span-4">
                    <span className="block font-mono text-[8.5px] text-[#6d685e] tabular-nums">
                      {leadBurstCount} reqs
                    </span>
                    <strong className="num font-display text-lg font-bold text-[#18181b] sm:text-xl">
                      {cacheMode === "redis-hot" ? "0.72ms" : "45.6ms"}
                    </strong>
                    <span className="block font-mono text-[8.5px] font-medium text-[#0d7a5f]">
                      {cacheMode === "redis-hot" ? "+40% throughput" : "CRM bottleneck"}
                    </span>
                  </div>

                  <div className="col-span-7 flex h-16 items-end gap-1.5 rounded-lg border border-black/10 bg-white p-2.5 shadow-sm sm:col-span-8">
                    {latencyBars.map((val, idx) => {
                      const heightRatio =
                        cacheMode === "redis-hot"
                          ? Math.max(0.16, Math.min(1, (val * 22) / 100))
                          : Math.min(1, (val * 1.75) / 100);
                      return (
                        <motion.div
                          key={idx}
                          animate={{ scaleY: heightRatio }}
                          transition={{ type: "spring", stiffness: 280, damping: 22 }}
                          className={`h-full flex-1 origin-bottom rounded-t ${
                            cacheMode === "redis-hot" ? "bg-[#137333]" : "bg-[#ea580c]"
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#141413] px-2.5 py-1 font-mono text-[9px] font-medium text-white">
                    Latency trace report
                  </span>
                  <span className="font-mono text-[9px] text-[#56524a]">
                    Click toggle to simulate burst
                  </span>
                </div>
              </div>

              <h3 className="mt-7 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--text)]">
                Latency is a
                <br />
                design material.
              </h3>

              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--text-2)]">
                Every workflow starts from query traces. The next optimization usually comes from where database hops stall.
              </p>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled, 740);
                  onSelectProject?.("avanse");
                }}
                className="mt-4 rounded-sm text-left text-[13.5px] text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--live)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                Redis pre-evaluation yielded +40% backend throughput at SmartConnect →
              </button>
            </div>

            {/* Quadrant 4: Own the unglamorous parts. */}
            <div className="pt-12 md:pl-10">
              <div className="relative flex h-[200px] items-center justify-center overflow-hidden rounded-lg border border-[var(--line)] bg-[#141413] p-4">
                {/* Back left tilted state card */}
                <div className="hidden sm:block w-[165px] -translate-x-24 -rotate-3 rounded-lg border border-black/15 bg-white p-2.5 text-[#141413] shadow-lg">
                  <span className="font-mono text-[8.5px] font-semibold text-[#6d685e]">
                    WEBHOOK RETRY
                  </span>
                  <p className="mt-1 font-mono text-[9.5px] font-semibold">
                    Idempotent Key OK
                  </p>
                  <p className="mt-0.5 text-[8.5px] text-[#56524a]">0 duplicate charges</p>
                </div>

                {/* Front Interactive Concurrency Modal Card */}
                <button
                  type="button"
                  aria-pressed={mutexEnabled}
                  onClick={toggleMutexTest}
                  className="relative z-10 w-[235px] rounded-xl border border-black/15 bg-white p-3.5 text-left text-[#141413] shadow-2xl transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ccf65]"
                >
                  <div className="flex items-center justify-between font-mono text-[9px]">
                    <span className="font-bold text-[#141413]">
                      SERIALIZABLE BAY LOCK
                    </span>
                    {mutexEnabled ? (
                      <CheckCircle2 size={12} className="text-[#137333]" />
                    ) : (
                      <ShieldAlert size={12} className="text-[#b91c1c]" />
                    )}
                  </div>

                  <p className="mt-1.5 text-[11px] font-semibold text-[#18181b]">
                    {mutexEnabled
                      ? "Mutex lock holds 4 parallel bays."
                      : "Naive insert collided sequence."}
                  </p>

                  <div className="mt-2.5 flex items-center justify-between rounded-md bg-[#f4f1ea] px-2.5 py-1.5 font-mono text-[9.5px]">
                    <span className={mutexEnabled ? "font-medium text-[#137333]" : "font-medium text-[#b91c1c]"}>
                      {collisionNote}
                    </span>
                    <span className="rounded bg-[#141413] px-1.5 py-0.5 text-[8.5px] text-white">
                      Test lock
                    </span>
                  </div>
                </button>
              </div>

              <h3 className="mt-7 font-display text-[1.75rem] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--text)]">
                Own the
                <br />
                unglamorous parts.
              </h3>

              <p className="mt-3 text-[14.5px] leading-relaxed text-[var(--text-2)]">
                Mutex locks, webhooks, deadlocks, and post-deploy triage. That&apos;s where teams decide to trust an engineer.
              </p>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled, 740);
                  onSelectProject?.("hafele-lg");
                }}
                className="mt-4 rounded-sm text-left text-[13.5px] text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--live)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                Zero regressions &amp; 99.98% uptime across Häfele &amp; LG production systems →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
