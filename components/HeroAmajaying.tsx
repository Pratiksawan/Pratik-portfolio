"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { ArrowRight, Check } from "lucide-react";
import { useSite } from "@/components/SiteContext";
import { Button } from "@/components/ui/button";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";
import type { ShowcaseProjectId } from "./ProjectDrawerModal";

type HeroDeckId = "motodock" | "apnasplit" | "avanse" | "hafele-lg";

interface StackCard {
  id: HeroDeckId;
  title: string;
  roleTag: string;
}

const HERO_DECK: StackCard[] = [
  {
    id: "motodock",
    title: "MotoDock",
    roleTag: "AI SaaS & backend",
  },
  {
    id: "apnasplit",
    title: "ApnaSplit",
    roleTag: "Android & web sync",
  },
  {
    id: "avanse",
    title: "Avanse & Häfele",
    roleTag: "Enterprise AI",
  },
];

function CardScreenArt({ id }: { id: HeroDeckId }) {
  const map = {
    motodock: {
      src: "/work/motodock.png",
      alt: "MotoDock — AI Workshop Operating System",
    },
    apnasplit: {
      src: "/work/apnasplit.png",
      alt: "ApnaSplit — Kotlin Offline to Web UPI Settlement",
    },
    avanse: {
      src: "/work/avanse.png",
      alt: "Avanse & Sampark AI — WhatsApp Flows & Redis Guard",
    },
    "hafele-lg": {
      src: "/work/hafele-lg.png",
      alt: "Häfele & LG Enterprise Production SLA",
    },
  }[id];

  return (
    <div className="relative h-[222px] w-full overflow-hidden bg-[var(--bg-sunk)] sm:h-[242px]">
      <img
        src={map.src}
        alt={map.alt}
        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
      />
    </div>
  );
}

export default function HeroAmajaying({
  onSelectProject,
}: {
  onSelectProject: (id: ShowcaseProjectId) => void;
}) {
  const { soundEnabled } = useSite();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [frontIndex, setFrontIndex] = useState(0);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setIsCompactViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const handleCopyEmail = async () => {
    playTactileClick(soundEnabled, 780);
    try {
      await navigator.clipboard.writeText(RESUME_DATA.email);
      setCopiedEmail(true);
      try {
        void confetti({
          particleCount: 16,
          spread: 42,
          origin: { y: 0.65 },
          colors: ["#3ccf65", "#efebe4", "#60a5fa"],
          disableForReducedMotion: true,
        });
      } catch {
        // ignore headless errors
      }
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const orderedCards = [
    HERO_DECK[(frontIndex + 2) % HERO_DECK.length],
    HERO_DECK[(frontIndex + 1) % HERO_DECK.length],
    HERO_DECK[frontIndex],
  ];

  return (
    <section
      id="home"
      className="relative overflow-x-clip pb-20 pt-32 sm:pb-28 sm:pt-40"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Ajay Khatri Exact Proportion & Restraint */}
          <div className="lg:col-span-6">
            {/* Live Availability Pill */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--line-2)] bg-[var(--bg-elev)] px-3.5 py-1.5 text-xs text-[var(--text-2)]">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-[var(--live)] animate-pulse"
              />
              <span>Open to select senior roles: AI &amp; full-stack engineering</span>
            </div>

            {/* Expressive Headline (white + muted warm grey + unbroken emerald dotted underline) */}
            <h1 className="mt-7 font-display text-[2.25rem] font-bold leading-[1.04] tracking-[-0.035em] text-[var(--text)] sm:text-[3.1rem] lg:text-[3.5rem]">
              I started with{" "}
              <span className="whitespace-nowrap text-[var(--text-2)]">
                MERN APIs.
              </span>{" "}
              Now I ship AI products{" "}
              <a
                href="#work"
                onClick={() => playTactileClick(soundEnabled)}
                className="whitespace-nowrap rounded-sm underline decoration-dotted decoration-[var(--live)] decoration-[3px] underline-offset-[10px] transition-colors hover:text-[var(--live)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--live)]"
              >
                in code.
              </a>
            </h1>

            {/* Concise 3-Line Bio */}
            <p className="mt-6 max-w-[450px] text-pretty text-base leading-[1.6] text-[var(--text-2)] sm:text-[17px]">
              Based in{" "}
              <span className="underline decoration-[var(--line-2)] underline-offset-4">
                Navi Mumbai
              </span>
              . I architect AI products and ship SaaS at{" "}
              <a
                href="https://motodock.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                MotoDock
              </a>{" "}
              and{" "}
              <a
                href="https://www.apnasplit.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm underline decoration-[var(--line-2)] underline-offset-4 transition-colors hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                ApnaSplit
              </a>
              . Previously enterprise systems for Avanse &amp;{" "}
              <span className="underline decoration-[var(--line-2)] underline-offset-4">
                Häfele
              </span>
              .
            </p>

            {/* Strictly 2 Clean Pill CTAs (See my work + Email Copy) */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild variant="primary" size="md">
                <a
                  href="#work"
                  onClick={() => playTactileClick(soundEnabled)}
                  className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
                >
                  <span>See my work</span>
                  <ArrowRight size={14} strokeWidth={2} />
                </a>
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={handleCopyEmail}
                className="text-[13.5px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
              >
                {copiedEmail ? (
                  <>
                    <Check size={13} className="text-[var(--live)]" />
                    <span className="text-[var(--live)]">Copied email!</span>
                  </>
                ) : (
                  <span>{RESUME_DATA.email}</span>
                )}
              </Button>
            </div>
          </div>

          {/* Right Column: Clean Tilted 3-Card Product Stack */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto h-[312px] w-full max-w-[392px] sm:h-[332px] sm:max-w-[420px]">
              {orderedCards.map((card, layerIdx) => {
                const isFront = layerIdx === 2;
                const transforms = [
                  {
                    rotate: 4,
                    x: isCompactViewport ? 10 : 24,
                    y: 22,
                    scale: 0.94,
                    z: 10,
                  },
                  {
                    rotate: -2.2,
                    x: isCompactViewport ? -6 : -10,
                    y: 12,
                    scale: 0.97,
                    z: 20,
                  },
                  { rotate: -3, x: 0, y: 0, scale: 1, z: 30 },
                ][layerIdx];

                return (
                  <motion.div
                    key={card.id}
                    onClick={() => {
                      playTactileClick(soundEnabled, isFront ? 760 : 620);
                      if (isFront) {
                        onSelectProject(card.id);
                      } else {
                        setFrontIndex(HERO_DECK.findIndex((c) => c.id === card.id));
                      }
                    }}
                    initial={false}
                    animate={{
                      rotate: transforms.rotate,
                      x: transforms.x,
                      y: transforms.y,
                      scale: transforms.scale,
                    }}
                    whileHover={
                      isFront
                        ? { rotate: 0, y: -5, scale: 1.015 }
                        : { y: transforms.y - 6 }
                    }
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    style={{ zIndex: transforms.z }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        if (isFront) onSelectProject(card.id);
                        else setFrontIndex(HERO_DECK.findIndex((c) => c.id === card.id));
                      }
                    }}
                    aria-label={`${card.title} (${card.roleTag}) — click to ${
                      isFront ? "open interactive demo" : "bring forward"
                    }`}
                    className="group absolute inset-x-0 top-0 cursor-pointer overflow-hidden rounded-xl border border-[var(--line-2)] bg-[#161514] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.58)] ring-1 ring-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--live)]"
                  >
                    <CardScreenArt id={card.id} />

                    {/* Sleek Dark Caption Strip matching amajaying.com */}
                    <div className="flex items-center justify-between border-t border-white/10 bg-[#161514] px-4 py-2.5">
                      <span className="font-display text-[13px] font-semibold text-[#efebe4]">
                        {card.title}
                      </span>
                      <span className="text-[11.5px] text-[#bdb8ae]">
                        {card.roleTag}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
