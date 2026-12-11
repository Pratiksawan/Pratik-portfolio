"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Download, ExternalLink, Printer } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import { useSite } from "@/components/SiteContext";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

const ALL_TOOLS = [
  "TypeScript",
  "JavaScript (ES6+)",
  "Node.js",
  "Next.js 15",
  "React 18/19",
  "Kotlin 2.2 (Jetpack Compose)",
  "Tailwind CSS",
  "Express.js",
  "Google Gemini API",
  "ChatGPT / OpenAI API",
  "Meta WhatsApp Cloud API & Flows",
  "PostgreSQL",
  "SQL Server",
  "Room SQLite",
  "Cloud Firestore",
  "Redis Caching & Locks",
  "Prisma ORM",
  "Firebase Functions v2",
  "MongoDB",
  "Docker",
  "Playwright",
  "Vitest",
  "Jest / Mocha",
  "GitHub / GitLab CI/CD",
  "Vercel / Render / Railway",
];

export default function ResumePage() {
  const { soundEnabled } = useSite();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [useRawPdfFrame, setUseRawPdfFrame] = useState(false);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    playTactileClick(soundEnabled, 780);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(RESUME_DATA.email);
      setCopiedEmail(true);
      copyTimerRef.current = setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const focusRing =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]";

  return (
    <>
      <a href="#main" className="skip-link">
        Skip to résumé
      </a>
      <Header />

      <main
        id="main"
        className="mx-auto max-w-[620px] px-5 pb-20 pt-28 sm:pt-32 print:max-w-none print:p-0"
      >
        {/* Top Résumé Header matching amajaying.com/resume (--col: 620px) */}
        <header className="pb-8 print:border-b print:border-black/15 print:pb-5">
          <span className="text-xs text-[var(--text-3)] print:hidden">
            résumé
          </span>

          <h1 className="mt-2 font-display text-4xl font-bold tracking-[-0.03em] text-[var(--text)] sm:text-[3.1rem] sm:leading-[1.06] print:text-3xl print:text-black">
            {RESUME_DATA.name}
          </h1>

          <p className="mt-2 text-lg text-[var(--text)] sm:text-xl print:text-base print:text-black">
            <strong className="font-semibold">AI &amp; Full Stack Engineer</strong>{" "}
            <em className="font-serif italic font-normal text-[var(--text-2)] print:text-neutral-700">
              &amp; systems builder
            </em>
          </p>

          {/* Single Compact Dot-Separated Contact Bar (fits cleanly on 1 line) */}
          <ul className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[var(--text-2)] print:text-neutral-700">
            <li>Navi Mumbai, India</li>
            <li aria-hidden="true" className="text-[var(--text-3)]">
              ·
            </li>
            <li>
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`rounded-sm underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] print:no-underline ${focusRing}`}
              >
                {copiedEmail ? `Copied ${RESUME_DATA.email}` : RESUME_DATA.email}
              </button>
            </li>
            <li aria-hidden="true" className="text-[var(--text-3)]">
              ·
            </li>
            <li>
              <a
                href={RESUME_DATA.github}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-sm underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] print:no-underline ${focusRing}`}
              >
                GitHub
              </a>
            </li>
            <li aria-hidden="true" className="text-[var(--text-3)]">
              ·
            </li>
            <li>
              <a
                href={RESUME_DATA.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className={`rounded-sm underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] print:no-underline ${focusRing}`}
              >
                LinkedIn
              </a>
            </li>
          </ul>

          {/* Primary Download Pill Matching amajaying.com/resume + Print link */}
          <div className="mt-7 flex flex-wrap items-center gap-4 print:hidden">
            <a
              href={RESUME_DATA.resumePdf}
              download="Pratik_Sawant_Resume.pdf"
              onClick={() => playTactileClick(soundEnabled, 780)}
              className={`inline-flex items-center gap-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-[13.5px] font-semibold text-[var(--bg)] shadow-sm transition-opacity hover:opacity-90 ${focusRing}`}
            >
              <span>Download PDF</span>
              <Download size={14} strokeWidth={2} />
            </a>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                window.print();
              }}
              className={`inline-flex items-center gap-1.5 rounded-sm text-xs text-[var(--text-2)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] ${focusRing}`}
            >
              <Printer size={12} />
              <span>Print A4</span>
            </button>

            <a
              href={RESUME_DATA.resumePdf}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 rounded-sm text-xs text-[var(--text-3)] transition-colors hover:text-[var(--text)] ${focusRing}`}
            >
              <span>Open PDF tab</span>
              <ExternalLink size={11} />
            </a>
          </div>
        </header>

        {/* Direct Clean A4 Document Preview Frame (always renders crisp white paper, toggleable to browser PDF embed) */}
        <div className="mb-14 print:hidden">
          <div className="overflow-hidden rounded-xl border border-[var(--line-2)] bg-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.45)]">
            {useRawPdfFrame ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/10 bg-[#f8f7f4] px-4 py-2.5 text-[11px] text-[#52524e]">
                  <span>
                    Inline PDF preview — if blocked on mobile or in-app browsers, open or download directly:
                  </span>
                  <div className="flex items-center gap-3 font-medium text-[#11100f]">
                    <a
                      href={RESUME_DATA.resumePdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-1 rounded-sm underline decoration-black/25 underline-offset-4 hover:text-[#137333] ${focusRing}`}
                    >
                      <span>Open PDF</span>
                      <ExternalLink size={11} />
                    </a>
                    <a
                      href={RESUME_DATA.resumePdf}
                      download="Pratik_Sawant_Resume.pdf"
                      className={`inline-flex items-center gap-1 rounded-sm underline decoration-black/25 underline-offset-4 hover:text-[#137333] ${focusRing}`}
                    >
                      <span>Download</span>
                      <Download size={11} />
                    </a>
                  </div>
                </div>
                <iframe
                  src={`${RESUME_DATA.resumePdf}#toolbar=0&navpanes=0&view=FitH`}
                  title="Pratik Sawant Résumé (PDF)"
                  className="h-[520px] w-full border-0 bg-white sm:h-[820px]"
                />
              </div>
            ) : (
              <article className="px-6 py-7 text-[#141413] sm:px-9 sm:py-9">
                {/* Paper Header */}
                <div className="border-b-2 border-[#141413] pb-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-xl font-extrabold tracking-tight text-[#11100f]">
                      PRATIK SAWANT
                    </h2>
                    <span className="font-mono text-[10px] font-medium text-[#56524a]">
                      4+ YRS PRODUCTION EXP · NAVI MUMBAI
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] font-semibold text-[#137333]">
                    Full Stack &amp; AI Systems Engineer · LLM Guardrails · Node.js · TypeScript · Kotlin
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#56524a]">
                    pratiksawant542@gmail.com · +91 7039603576 · motodock.in · apnasplit.com
                  </p>
                </div>

                {/* Paper Summary */}
                <div className="mt-3.5">
                  <h3 className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#137333]">
                    Summary
                  </h3>
                  <p className="mt-1 text-[11px] leading-relaxed text-[#27272a]">
                    Full Stack &amp; AI Engineer owning conversational AI systems, deterministic LLM guardrails (Zod, regex, retry &amp; transactional locks), high-concurrency Node.js/TypeScript APIs, Redis pre-evaluation (&lt;0.8ms), and shipped SaaS products from schema to post-launch SLA.
                  </p>
                </div>

                {/* Paper Experience */}
                <div className="mt-3.5">
                  <h3 className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#137333]">
                    Experience
                  </h3>
                  <div className="mt-1.5 space-y-2.5 text-[11px] leading-snug text-[#27272a]">
                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-semibold text-[#11100f]">
                        <span>Software Engineer · SmartConnect Technologies</span>
                        <span className="num font-mono text-[10px] text-[#56524a]">
                          Nov 2023 – Present
                        </span>
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px]">
                        <li>
                          Owned <strong>Häfele GmbH</strong> AI chatbot platform end-to-end maintaining <strong>99.98% uptime</strong> and deterministic fallback guardrails.
                        </li>
                        <li>
                          Engineered <strong>Avanse Sampark AI</strong> &amp; Meta WhatsApp Flows with Redis pre-evaluation (<strong>&lt;0.8ms</strong>) lifting API throughput <strong>+40%</strong>.
                        </li>
                        <li>
                          Resolved critical race &amp; production locking issues across <strong>LG Electronics</strong> enterprise systems.
                        </li>
                      </ul>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-semibold text-[#11100f]">
                        <span>Software Developer · Jain Info X</span>
                        <span className="num font-mono text-[10px] text-[#56524a]">
                          Apr 2023 – Jul 2023
                        </span>
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px]">
                        <li>
                          Built responsive enterprise interfaces, REST API integrations, and non-blocking Excel/PDF reporting export engines.
                        </li>
                      </ul>
                    </div>

                    <div>
                      <div className="flex flex-wrap items-baseline justify-between gap-2 font-semibold text-[#11100f]">
                        <span>Software Developer · Tech Sierra</span>
                        <span className="num font-mono text-[10px] text-[#56524a]">
                          Dec 2021 – Mar 2023
                        </span>
                      </div>
                      <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10.5px]">
                        <li>
                          Shipped React/Node.js applications, ChatGPT &amp; NLU multi-turn bots, and Jest/Mocha test suites (<strong>99.5%+</strong> stability).
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Paper Live Products */}
                <div className="mt-3.5">
                  <h3 className="font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#137333]">
                    Shipped Products
                  </h3>
                  <div className="mt-1.5 space-y-1.5 text-[10.5px] leading-snug text-[#27272a]">
                    <p>
                      <strong className="text-[#11100f]">MotoDock (motodock.in)</strong> — Multi-tenant B2B Auto Workshop ERP &amp; Gemini Hinglish AI SaaS, Zod-validated BOM, 5-role RBAC, GST PDF &amp; UPI QR.
                    </p>
                    <p>
                      <strong className="text-[#11100f]">ApnaSplit (apnasplit.com)</strong> — Offline-first Kotlin 2.2 Compose Room Android host synced via Firebase v2 to React web UPI settlement.
                    </p>
                  </div>
                </div>

                {/* Paper Skills & Education */}
                <div className="mt-3.5 grid grid-cols-1 gap-2 border-t border-black/15 pt-3 text-[10px] text-[#3f3f46] sm:grid-cols-12">
                  <div className="sm:col-span-7">
                    <strong className="text-[#11100f]">Core Stack:</strong> TypeScript, Node.js, Next.js, React, Kotlin, PostgreSQL, Redis, Prisma, Gemini AI, WhatsApp Cloud API, Docker, Playwright.
                  </div>
                  <div className="sm:col-span-5 sm:text-right">
                    <strong className="text-[#11100f]">B.Sc. Computer Science</strong> · MGM College, Kalamboli (2018 — 2021)
                  </div>
                </div>
              </article>
            )}
          </div>

          <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-3)]">
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                setUseRawPdfFrame((prev) => !prev);
              }}
              className={`rounded-sm underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] ${focusRing}`}
            >
              {useRawPdfFrame ? "Switch back to crisp A4 preview" : "Switch to raw browser PDF embed"}
            </button>
            {copiedEmail && (
              <span className="inline-flex items-center gap-1 font-mono text-[var(--live)]">
                <Check size={11} /> Email copied
              </span>
            )}
          </div>
        </div>

        {/* Structured Two-Column Editorial HTML Résumé */}
        <div className="divide-y divide-[var(--line)] border-t border-[var(--line)]">
          {/* Summary */}
          <section className="py-7">
            <h2 className="text-xs font-medium text-[var(--text-3)] print:text-neutral-500">
              Summary
            </h2>
            <p className="mt-3 text-pretty text-[15px] leading-[1.68] text-[var(--text-2)] print:text-sm print:text-neutral-800">
              {RESUME_DATA.summary}
            </p>
          </section>

          {/* Experience */}
          <section className="py-7">
            <h2 className="text-xs font-medium text-[var(--text-3)] print:text-neutral-500">
              Experience
            </h2>
            <ol className="mt-4 space-y-6">
              {RESUME_DATA.experiences.map((exp) => (
                <li
                  key={exp.company}
                  className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="num font-mono text-xs text-[var(--text-3)] sm:col-span-3 print:text-neutral-500">
                    {exp.period}
                    <span className="mt-0.5 block text-[11px]">{exp.location}</span>
                  </div>
                  <div className="sm:col-span-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <strong className="font-display text-[15px] font-bold text-[var(--text)] print:text-black">
                        {exp.role}
                      </strong>
                      <span className="text-sm text-[var(--text-2)] print:text-neutral-700">
                        {exp.company}
                      </span>
                    </div>
                    <p className="mt-1.5 text-pretty text-sm leading-relaxed text-[var(--text-2)] print:text-xs print:text-neutral-800">
                      {exp.summary}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--text-2)] print:text-neutral-700">
                      {exp.points.map((point) => (
                        <li key={point} className="flex items-start gap-2">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-[var(--live)] print:bg-black" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Projects */}
          <section className="py-7">
            <h2 className="text-xs font-medium text-[var(--text-3)] print:text-neutral-500">
              Projects
            </h2>
            <ol className="mt-4 space-y-6">
              {RESUME_DATA.projects.map((project, i) => (
                <li
                  key={project.id}
                  className="grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="num font-mono text-xs text-[var(--text-3)] sm:col-span-3 print:text-neutral-500">
                    {i === 0 ? "Live SaaS" : i === 1 ? "Android + Web" : "Systems"}
                  </div>
                  <div className="sm:col-span-9">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <strong className="font-display text-[15px] font-bold text-[var(--text)] print:text-black">
                        {project.title}
                      </strong>
                      {project.url && (
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`inline-flex items-center gap-0.5 rounded-sm font-mono text-xs text-[var(--live)] underline underline-offset-4 print:text-black ${focusRing}`}
                        >
                          <span>{project.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}</span>
                          <ArrowUpRight size={11} />
                        </a>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-[11px] text-[var(--text-3)] print:text-neutral-600">
                      {project.stack}
                    </p>
                    <ul className="mt-2 space-y-1 text-xs leading-relaxed text-[var(--text-2)] print:text-neutral-700">
                      {project.points.map((pt) => (
                        <li key={pt} className="flex items-start gap-2">
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-[var(--live)] print:bg-black" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Tools */}
          <section className="py-7">
            <h2 className="text-xs font-medium text-[var(--text-3)] print:text-neutral-500">
              Tools
            </h2>
            <p className="mt-3 text-pretty text-sm leading-[1.75] text-[var(--text-2)] print:text-xs print:text-neutral-800">
              {ALL_TOOLS.join(", ")}.
            </p>
          </section>

          {/* Strengths */}
          <section className="py-7">
            <h2 className="text-xs font-medium text-[var(--text-3)] print:text-neutral-500">
              Strengths
            </h2>
            <ol className="mt-4 space-y-3">
              {RESUME_DATA.strengths.map((s) => (
                <li
                  key={s.title}
                  className="grid grid-cols-1 gap-1 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="text-xs font-semibold text-[var(--text)] sm:col-span-4 print:text-black">
                    {s.title}
                  </div>
                  <div className="text-sm text-[var(--text-2)] sm:col-span-8 print:text-xs print:text-neutral-800">
                    {s.description}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Education */}
          <section className="py-7">
            <h2 className="text-xs font-medium text-[var(--text-3)] print:text-neutral-500">
              Education
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-1.5 sm:grid-cols-12 sm:gap-4">
              <div className="num font-mono text-xs text-[var(--text-3)] sm:col-span-3 print:text-neutral-500">
                2018 — 2021
              </div>
              <div className="sm:col-span-9">
                <strong className="font-display text-[15px] font-bold text-[var(--text)] print:text-black">
                  {RESUME_DATA.education.degree}
                </strong>
                <p className="mt-0.5 text-sm text-[var(--text-2)] print:text-xs print:text-neutral-700">
                  {RESUME_DATA.education.institution} ({RESUME_DATA.education.graduation})
                </p>
              </div>
            </div>
          </section>

          {/* Backlinks Footer Note */}
          <section className="py-7 print:hidden">
            <p className="text-sm text-[var(--text-2)]">
              The interactive version lives on the site:{" "}
              <Link
                href="/#work"
                className={`rounded-sm font-medium text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 hover:decoration-[var(--live)] ${focusRing}`}
              >
                shipped work
              </Link>
              ,{" "}
              <Link
                href="/#craft"
                className={`rounded-sm font-medium text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 hover:decoration-[var(--live)] ${focusRing}`}
              >
                how I work
              </Link>{" "}
              and{" "}
              <Link
                href="/#about"
                className={`rounded-sm font-medium text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 hover:decoration-[var(--live)] ${focusRing}`}
              >
                experience &amp; stack
              </Link>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
      <CommandPalette />
    </>
  );
}
