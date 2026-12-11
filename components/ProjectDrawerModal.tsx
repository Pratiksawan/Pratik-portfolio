"use client";

import { ArrowUpRight, CheckCircle2, ShieldAlert, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ENTERPRISE_SYSTEMS, type EnterpriseSystem } from "@/data/projects";
import ApnaSplitBento from "./ApnaSplitBento";
import MotoDockBento from "./MotoDockBento";

export type ShowcaseProjectId =
  | "motodock"
  | "apnasplit"
  | "avanse"
  | "hafele-lg"
  | "whatsapp-chatbot"
  | "ecommerce"
  | null;

interface ProjectDrawerModalProps {
  projectId: ShowcaseProjectId;
  onClose: () => void;
}

function EnterpriseSystemCaseStudy({
  system,
  codeTag,
}: {
  system: EnterpriseSystem;
  codeTag: string;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
              {system.context}
            </span>
            <h3 className="mt-1 font-display text-xl font-bold text-[var(--text)] sm:text-2xl">
              {system.company} — {system.headline}
            </h3>
          </div>
          <Badge variant="emerald" className="num">
            {system.outcomeMetric}
          </Badge>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-2)]">
          {system.problem}
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-2.5">
            {system.architecture.map((pt) => (
              <div
                key={pt}
                className="flex items-start gap-2.5 rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-3 text-xs leading-relaxed text-[var(--text)]"
              >
                <CheckCircle2
                  size={14}
                  className="mt-0.5 shrink-0 text-[var(--live)]"
                />
                <span>{pt}</span>
              </div>
            ))}
            <div className="rounded-xl border border-[var(--blue-25)] bg-[var(--blue-10)] p-3.5 text-xs text-[var(--text)]">
              <strong className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[var(--accent-blue)]">
                <ShieldAlert size={13} /> PRODUCTION GUARDRAIL
              </strong>
              <p className="mt-1">{system.guardrailNote}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0d0d0c] text-[#efebe4]">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 font-mono text-[10px] text-[#8b857c]">
                <span>{system.codePreviewTitle}</span>
                <span className="text-[#3ccf65]">{codeTag}</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-[#6ee7b7]">
                <code>{system.codePreview}</code>
              </pre>
            </div>
            <div className="flex flex-wrap gap-1.5 border-t border-white/10 px-4 py-3">
              {system.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-white/10 bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] text-[#bdb8ae]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProjectDrawerModal({
  projectId,
  onClose,
}: ProjectDrawerModalProps) {
  const avanseSystem = ENTERPRISE_SYSTEMS.find((s) => s.id === "avanse")!;
  const hafeleSystem = ENTERPRISE_SYSTEMS.find((s) => s.id === "hafele")!;
  const lgSystem = ENTERPRISE_SYSTEMS.find((s) => s.id === "lg")!;
  const whatsappSystem = ENTERPRISE_SYSTEMS.find((s) => s.id === "whatsapp-chatbot")!;
  const ecommerceSystem = ENTERPRISE_SYSTEMS.find((s) => s.id === "ecommerce")!;

  const projectLabel =
    projectId === "motodock"
      ? "MotoDock · motodock.in"
      : projectId === "apnasplit"
        ? "ApnaSplit · apnasplit.com"
        : projectId === "avanse"
          ? "Avanse Financial · Sampark AI"
          : projectId === "hafele-lg"
            ? "Häfele GmbH & LG Electronics · Reliability"
            : projectId === "whatsapp-chatbot"
              ? "WhatsApp Business Chatbot · Meta Flows"
              : projectId === "ecommerce"
                ? "E-Commerce Web App · MERN + Razorpay"
                : "";

  return (
    <Dialog
      open={Boolean(projectId)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--bg-elev)] px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-3">
            <Badge variant="emerald">CASE STUDY</Badge>
            <DialogTitle className="sr-only">
              {projectLabel || "Project case study and interactive sandbox"}
            </DialogTitle>
            <DialogDescription className="hidden font-mono text-xs text-[var(--text-2)] sm:inline">
              {projectLabel}
            </DialogDescription>
          </div>

          <DialogClose asChild>
            <button
              type="button"
              aria-label="Close case study drawer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-2)] bg-[var(--bg-sunk)] py-1 pl-3 pr-2.5 font-mono text-xs font-medium text-[var(--text)] transition-colors hover:border-[var(--text-3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              <span>Close</span>
              <X size={14} strokeWidth={1.75} />
            </button>
          </DialogClose>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-7">
          {projectId === "motodock" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-5 md:grid-cols-3">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--live)]">
                    PROBLEM
                  </span>
                  <p className="mt-1 text-pretty text-xs leading-relaxed text-[var(--text-2)]">
                    Independent garages struggle with manual paper job cards, parts inventory leakage, GST calculation errors, and messy Hinglish technician notes.
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                    WHAT I ENGINEERED
                  </span>
                  <p className="mt-1 text-pretty text-xs leading-relaxed text-[var(--text-2)]">
                    Multi-tenant SaaS ERP (Node.js, TypeScript, React, Prisma) with atomic job-card numbering, 5-role RBAC, and Gemini Hinglish AI strictly bounded by Zod schemas.
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text)]">
                    IMPACT &amp; LIVE SITE
                  </span>
                  <p className="mt-1 text-pretty text-xs font-medium leading-relaxed text-[var(--text)]">
                    Commercial SaaS live across Starter/Pro/Growth plans at{" "}
                    <a
                      href="https://motodock.in/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-sm text-[var(--live)] underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
                    >
                      motodock.in ↗
                    </a>
                  </p>
                </div>
              </div>
              <MotoDockBento recruiterMode={false} inModal />
            </div>
          )}

          {projectId === "apnasplit" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-5 md:grid-cols-3">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--live)]">
                    PROBLEM
                  </span>
                  <p className="mt-1 text-pretty text-xs leading-relaxed text-[var(--text-2)]">
                    Trip groups rarely want everyone to download and register inside a brand-new expense app just to settle one weekend trip.
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-blue)]">
                    WHAT I ENGINEERED
                  </span>
                  <p className="mt-1 text-pretty text-xs leading-relaxed text-[var(--text-2)]">
                    Native Kotlin 2.2 + Jetpack Compose Android host app (offline Room SQLite) synced via Cloud Functions v2 &amp; Firestore to a zero-install React web guest portal + UPI QR.
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text)]">
                    IMPACT &amp; LIVE SITE
                  </span>
                  <p className="mt-1 text-pretty text-xs font-medium leading-relaxed text-[var(--text)]">
                    Instant cross-platform settlement shipped at{" "}
                    <a
                      href="https://www.apnasplit.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-sm text-[var(--live)] underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
                    >
                      apnasplit.com ↗
                    </a>
                  </p>
                </div>
              </div>
              <ApnaSplitBento recruiterMode={false} inModal />
            </div>
          )}

          {projectId === "avanse" && (
            <EnterpriseSystemCaseStudy system={avanseSystem} codeTag="REDIS + FLOWS" />
          )}

          {projectId === "whatsapp-chatbot" && (
            <EnterpriseSystemCaseStudy system={whatsappSystem} codeTag="META FLOW JSON" />
          )}

          {projectId === "ecommerce" && (
            <EnterpriseSystemCaseStudy system={ecommerceSystem} codeTag="MERN + RAZORPAY" />
          )}

          {projectId === "hafele-lg" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {[hafeleSystem, lgSystem].map((sys) => (
                <div
                  key={sys.id}
                  className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-6"
                >
                  <div>
                    <Badge variant="emerald" className="num">
                      {sys.outcomeMetric}
                    </Badge>
                    <h3 className="mt-2 font-display text-xl font-bold text-[var(--text)]">
                      {sys.company}
                    </h3>
                    <p className="mt-0.5 text-xs font-semibold text-[var(--accent-blue)]">
                      {sys.headline}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-2)]">
                      {sys.problem}
                    </p>
                    <ul className="mt-3 space-y-2 text-xs text-[var(--text)]">
                      {sys.architecture.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <ArrowUpRight
                            size={12}
                            className="mt-0.5 shrink-0 text-[var(--live)]"
                          />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#0d0d0c] text-[#efebe4]">
                    <div className="border-b border-white/10 px-3 py-1.5 font-mono text-[10px] text-[#8b857c]">
                      {sys.codePreviewTitle}
                    </div>
                    <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-[#6ee7b7]">
                      <code>{sys.codePreview}</code>
                    </pre>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
