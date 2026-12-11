"use client";

import Link from "next/link";
import { ArrowUpRight, Bot } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

export default function AboutCareerSection() {
  const { soundEnabled, setAgentMode } = useSite();

  return (
    <section
      id="about"
      className="scroll-mt-24 border-t border-[var(--line)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h2 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] sm:text-[3.1rem]">
            <span className="text-[var(--text)]">Experience </span>
            <span className="text-[var(--text-3)]">&amp; stack.</span>
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium">
            <Link
              href="/resume"
              onClick={() => playTactileClick(soundEnabled)}
              className="inline-flex items-center gap-1 rounded-sm text-[var(--text)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--live)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              <span>Full résumé</span>
              <ArrowUpRight size={13} />
            </Link>

            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled, 820);
                setAgentMode(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-sm text-[var(--text-2)] underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
            >
              <Bot size={13} />
              <span>Agent (.md)</span>
            </button>
          </div>
        </div>

        {/* Hairline Date-on-Left Experience Table (amajaying.com /resume grammar) */}
        <div className="mt-12 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {RESUME_DATA.experiences.map((exp) => (
            <div
              key={exp.company}
              className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6"
            >
              <div className="sm:col-span-3">
                <span className="num font-mono text-xs tabular-nums text-[var(--text-3)]">
                  {exp.period}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-[var(--text-3)]">
                  {exp.location}
                </span>
              </div>

              <div className="sm:col-span-9">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text)]">
                    {exp.role}{" "}
                    <span className="font-normal text-[var(--text-2)]">
                      · {exp.company}
                    </span>
                  </h3>
                </div>
                <p className="mt-1.5 text-pretty text-[14.5px] leading-relaxed text-[var(--text-2)]">
                  {exp.summary}
                </p>
                <p className="mt-2 font-mono text-[11.5px] leading-relaxed text-[var(--text-3)]">
                  {exp.points.slice(0, 2).join(" · ")}
                </p>
              </div>
            </div>
          ))}

          {/* Education Row */}
          <div className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6">
            <div className="sm:col-span-3">
              <span className="num font-mono text-xs tabular-nums text-[var(--text-3)]">
                2018 — 2021
              </span>
            </div>
            <div className="sm:col-span-9">
              <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text)]">
                {RESUME_DATA.education.degree}
              </h3>
              <p className="mt-1 text-sm text-[var(--text-2)]">
                {RESUME_DATA.education.institution} · {RESUME_DATA.education.graduation}
              </p>
            </div>
          </div>
        </div>

        {/* Clean Hairline Skills Index (no heavy SaaS bento boxes) */}
        <div className="mt-14 divide-y divide-[var(--line)] border-b border-[var(--line)]">
          {RESUME_DATA.competencies.map((group) => (
            <div
              key={group.id}
              className="grid grid-cols-1 gap-1.5 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-xs font-medium text-[var(--text-3)] sm:col-span-4">
                {group.title}
              </span>
              <span className="text-[13.5px] leading-relaxed text-[var(--text-2)] sm:col-span-8">
                {group.skills.join(" · ")}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
