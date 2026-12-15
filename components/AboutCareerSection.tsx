"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import NumberFlow from "@number-flow/react";
import { ArrowUpRight, Bot } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

gsap.registerPlugin(ScrollTrigger);

export default function AboutCareerSection() {
  const { soundEnabled, setAgentMode } = useSite();
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const topLineRef = useRef<HTMLDivElement>(null);
  const inView = useInView(headingRef, { once: true, amount: 0.4 });
  const [yearsExp] = useState(4);

  useGSAP(
    () => {
      const rule = topLineRef.current;
      if (!rule) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          rule,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: rule,
              start: "top 88%",
              once: true,
            },
          },
        );
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="scroll-mt-24 border-t border-[var(--line)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <div
          ref={headingRef}
          className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] sm:text-[3.1rem]">
              <span className="text-[var(--text)]">Experience </span>
              <span className="text-[var(--text-3)]">&amp; stack.</span>
            </h2>
            <span className="num inline-flex items-baseline gap-0.5 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1 font-mono text-xs font-semibold text-[var(--live)]">
              <NumberFlow value={inView ? yearsExp : 1} />
              <span>+ yrs</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium">
            <Link
              href="/resume"
              prefetch={true}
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

        {/* Hairline Date-on-Left Experience Table with GSAP rule draw & Kedar square-anchor hover */}
        <div className="relative mt-12 divide-y divide-[var(--line)] border-b border-[var(--line)]">
          <div
            ref={topLineRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-[var(--line-2)]"
          />
          {RESUME_DATA.experiences.map((exp, idx) => (
            <motion.div
              key={exp.company}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.42, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ x: 6, transition: { duration: 0.24, ease: [0.2, 0.8, 0.2, 1] } }}
              className="group grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6"
            >
              <div className="sm:col-span-3">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block size-2 shrink-0 border border-[var(--line-2)] transition-all duration-300 group-hover:rotate-45 group-hover:border-[var(--live)] group-hover:bg-[var(--live)]"
                  />
                  <span className="num font-mono text-xs tabular-nums text-[var(--text-3)] transition-colors group-hover:text-[var(--text)]">
                    {exp.period}
                  </span>
                </div>
                <span className="mt-1 block pl-4 font-mono text-[11px] text-[var(--text-3)]">
                  {exp.location}
                </span>
              </div>

              <div className="sm:col-span-9">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-lg font-bold tracking-tight text-[var(--text)] transition-colors group-hover:text-[var(--live)]">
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
            </motion.div>
          ))}

          {/* Education Row */}
          <div className="grid grid-cols-1 gap-2 py-7 sm:grid-cols-12 sm:gap-6">
            <div className="sm:col-span-3">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block size-2 shrink-0 border border-[var(--line-2)]"
                />
                <span className="num font-mono text-xs tabular-nums text-[var(--text-3)]">
                  2018 — 2021
                </span>
              </div>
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
