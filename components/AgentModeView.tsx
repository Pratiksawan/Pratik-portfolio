"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  FileCode2,
  Terminal,
} from "lucide-react";
import { ENTERPRISE_SYSTEMS } from "@/data/projects";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

function buildAgentMarkdown(): string {
  const experienceMd = RESUME_DATA.experiences
    .map(
      (exp) =>
        `### ${exp.company} — ${exp.role}\n*Period:* ${exp.period} · *Location:* ${exp.location}\n\n${exp.summary}\n\n${exp.points
          .map((p) => `- ${p}`)
          .join("\n")}`,
    )
    .join("\n\n");

  const projectsMd = RESUME_DATA.projects
    .map(
      (proj) =>
        `### ${proj.title}${proj.url ? ` (${proj.url})` : ""}\n*Stack:* \`${proj.stack}\`\n\n${proj.points
          .map((p) => `- ${p}`)
          .join("\n")}`,
    )
    .join("\n\n");

  const enterpriseMd = ENTERPRISE_SYSTEMS.map(
    (sys) =>
      `- **${sys.company}** (${sys.outcomeMetric}): ${sys.headline} — ${sys.guardrailNote}`,
  ).join("\n");

  return `---
name: "${RESUME_DATA.name}"
role: "${RESUME_DATA.title}"
experience: "4+ years"
location: "${RESUME_DATA.location}"
email: "${RESUME_DATA.email}"
github: "${RESUME_DATA.github}"
linkedin: "${RESUME_DATA.linkedin}"
live_saas:
  - "https://motodock.in/"
  - "https://www.apnasplit.com/"
agent_summary: "AI & Full Stack Engineer specializing in deterministic Node.js/TypeScript guardrails around probabilistic Gemini/OpenAI workflows."
---

# ${RESUME_DATA.name} — ${RESUME_DATA.title}

> ${RESUME_DATA.subtitle}

## 00 / Verified Key Metrics
${RESUME_DATA.metrics
  .map((m) => `- **${m.label}**: \`${m.value}\` (${m.description})`)
  .join("\n")}

## 01 / Executive Summary
${RESUME_DATA.summary}

## 02 / Flagship Live Products & Systems
${projectsMd}

## 03 / Production Guardrails & Enterprise Systems
${enterpriseMd}

## 04 / Career History
${experienceMd}

## 05 / Core Competencies
${RESUME_DATA.competencies
  .map((c) => `- **${c.title}**: ${c.skills.join(", ")}`)
  .join("\n")}

## 06 / Education
- **${RESUME_DATA.education.degree}** — ${RESUME_DATA.education.institution} (${RESUME_DATA.education.graduation})
`;
}

const ASCII_ROWS: [string, string, string][] = [
  ["motodock.in (SaaS)", "Gemini + Zod + Prisma", "5-role RBAC"],
  ["apnasplit.com (Mobile)", "Kotlin Room -> Web", "Firebase v2"],
  ["avanse / sampark (CRM)", "Meta Flows + Redis", "<0.8ms Eval"],
  ["hafele-gmbh (Mesh)", "Async Queues + Retry", "99.98% Uptime"],
  ["lg-electronics (DB)", "Serializable Tx Lock", "0 Regressions"],
];

const ASCII_TOP = `${"+".padEnd(68, "-")}+`;
const ASCII_SEP = "+--------------------------+-----------------------+----------------+";

const ASCII_TELEMETRY = [
  ASCII_TOP,
  `${"| PRATIK_SAWANT // PRODUCTION_SYSTEMS_TELEMETRY (4+ YRS)".padEnd(68)}|`,
  ASCII_SEP,
  ...ASCII_ROWS.map(
    ([sys, stack, outcome]) =>
      `| ${sys.padEnd(24)} | ${stack.padEnd(21)} | ${outcome.padEnd(14)} |`,
  ),
  ASCII_SEP,
];

/**
 * Rapid non-blocking radial grid dissolve wipe when toggling Human <-> Agent (harsshhh.com craft)
 */
export function PixelDissolveCurtain({
  triggerKey,
}: {
  triggerKey: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (triggerKey === 0) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduced) return;

    setVisible(true);
    const t = setTimeout(() => setVisible(false), 440);
    return () => clearTimeout(t);
  }, [triggerKey]);

  if (!visible) return null;

  const cells = Array.from({ length: 48 }, (_, i) => i);

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: 0.42, ease: "easeOut" }}
      className="pointer-events-none fixed inset-0 z-50 grid grid-cols-8 grid-rows-6 overflow-hidden"
    >
      {cells.map((idx) => {
        const col = idx % 8;
        const row = Math.floor(idx / 8);
        const dist = Math.hypot(col - 3.5, row - 5);
        return (
          <motion.span
            key={idx}
            initial={{ opacity: 0.92, scale: 1 }}
            animate={{ opacity: 0, scale: 0.72 }}
            transition={{ duration: 0.26, delay: dist * 0.025 }}
            className="flex items-center justify-center border border-[var(--line)] bg-[var(--bg-sunk)] font-mono text-[10px] text-[var(--accent-blue)]"
          >
            <span className="opacity-45">
              {idx % 3 === 0 ? "01" : idx % 2 === 0 ? "::" : "[]"}
            </span>
          </motion.span>
        );
      })}
    </motion.div>
  );
}

export default function AgentModeView({
  onExitAgentMode,
  onOpenDossier,
  soundEnabled,
}: {
  onExitAgentMode: () => void;
  onOpenDossier: () => void;
  soundEnabled: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const markdownText = buildAgentMarkdown();

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const handleCopyMd = async () => {
    playTactileClick(soundEnabled, 740);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    try {
      await navigator.clipboard.writeText(markdownText);
      setCopied(true);
      copiedTimerRef.current = setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadMd = () => {
    playTactileClick(soundEnabled, 520);
    const blob = new Blob([markdownText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pratik-sawant-profile.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="LLM-Readable Agent View"
      className="min-h-dvh bg-[var(--bg)] pb-28 pt-24 text-[var(--text)] sm:pt-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {/* Agent Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-4 shadow-sm">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--blue-10,rgba(96,165,250,0.12))] text-[var(--accent-blue)]">
              <Terminal size={16} />
            </span>
            <div>
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--text)]">
                <span>agent view</span>
                <span className="rounded bg-[var(--blue-10,rgba(96,165,250,0.12))] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--accent-blue)]">
                  /pratik-sawant.md
                </span>
              </div>
              <p className="font-mono text-[11px] text-[var(--text-3)]">
                Structured plain-text &amp; YAML representation for AI agents and engineering reviewers.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMd}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-sunk)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--text)] transition-colors hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              {copied ? <Check size={13} className="text-[var(--live)]" /> : <Copy size={13} />}
              <span>{copied ? "Copied .md" : "Copy page"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadMd}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text-2)] transition-colors hover:border-[var(--line-2)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              <Download size={13} />
              <span>Export .md</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onOpenDossier();
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text-2)] transition-colors hover:border-[var(--line-2)] hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              <FileCode2 size={13} />
              <span>Print Résumé</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onExitAgentMode();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--text)] px-3.5 py-1.5 font-mono text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              <ArrowLeft size={13} />
              <span>Human view</span>
            </button>
          </div>
        </div>

        {/* ASCII Matrix Header */}
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--line-2)] bg-[#141519] p-4 font-mono text-[11px] leading-relaxed text-[#6ee7b7] shadow-sm">
          <pre>{ASCII_TELEMETRY.join("\n")}</pre>
        </div>

        {/* Structured Markdown Sheet */}
        <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] shadow-sm">
          <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--bg-sunk)] px-4 py-2.5 font-mono text-[11px] text-[var(--text-3)]">
            <span>llms-context · grounded portfolio extract</span>
            <span>{markdownText.length} chars</span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap p-5 font-mono text-xs leading-relaxed text-[var(--text)] sm:p-6">
            {markdownText}
          </pre>
        </div>
      </div>
    </motion.section>
  );
}
