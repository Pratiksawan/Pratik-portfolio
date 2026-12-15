"use client";

import { useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import NumberFlow from "@number-flow/react";
import { useAutoAnimate } from "@formkit/auto-animate/react";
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

interface BrandTileSpec {
  label: string;
  roleTag: string;
  accent: string;
  glow: string;
  glyph: "sc" | "md" | "as" | "av" | "hf" | "lg" | "jx" | "ts";
  projectId?: Exclude<ShowcaseProjectId, null>;
  scrollTarget?: string;
}

const BRAND_TILES: BrandTileSpec[] = [
  { label: "SmartConnect", roleTag: "AI Systems", accent: "#8b5cf6", glow: "rgba(139, 92, 246, 0.16)", glyph: "sc", projectId: "avanse" },
  { label: "MotoDock", roleTag: "AI SaaS · Live", accent: "#0284c7", glow: "rgba(56, 189, 248, 0.18)", glyph: "md", projectId: "motodock" },
  { label: "ApnaSplit", roleTag: "Android + Web", accent: "#087CFF", glow: "rgba(8, 124, 255, 0.16)", glyph: "as", projectId: "apnasplit" },
  { label: "Avanse", roleTag: "<0.8ms Redis", accent: "#1aa2aa", glow: "rgba(26, 162, 170, 0.18)", glyph: "av", projectId: "avanse" },
  { label: "Häfele", roleTag: "99.98% SLA", accent: "#ef4444", glow: "rgba(239, 68, 68, 0.14)", glyph: "hf", projectId: "hafele-lg" },
  { label: "LG", roleTag: "Atomic DB", accent: "#a50034", glow: "rgba(165, 0, 52, 0.16)", glyph: "lg", projectId: "hafele-lg" },
  { label: "Jain Info X", roleTag: "Enterprise UI", accent: "#73b7b5", glow: "rgba(115, 183, 181, 0.18)", glyph: "jx", scrollTarget: "#about" },
  { label: "Tech Sierra", roleTag: "ChatGPT + NLU", accent: "#06a5c4", glow: "rgba(6, 165, 196, 0.16)", glyph: "ts", projectId: "whatsapp-chatbot" },
];

gsap.registerPlugin(ScrollTrigger);

function BrandTile({
  spec,
  index,
  onActivate,
}: {
  spec: BrandTileSpec;
  index: number;
  onActivate: () => void;
}) {
  const [spot, setSpot] = useState({ x: 80, y: 28, active: false });
  const restTilt = index % 2 === 0 ? -0.65 : 0.65;

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.button
      type="button"
      onClick={onActivate}
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot((prev) => ({ ...prev, active: false }))}
      initial={{ opacity: 0, y: 14, rotate: restTilt * 2, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, rotate: restTilt, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.045, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={{
        rotate: 0,
        x: -2,
        y: -3,
        boxShadow: "4px 4px 0 var(--live-30)",
        transition: { duration: 0.28, ease: [0.2, 0.8, 0.2, 1] },
      }}
      whileTap={{ scale: 0.985, x: 0, y: 0 }}
      aria-label={spec.label}
      title={`${spec.label} — ${spec.roleTag}`}
      className="group relative flex h-14 items-center justify-center overflow-hidden rounded-lg border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 text-[var(--text)] transition-colors hover:border-[var(--line-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)] sm:px-3.5"
    >
      {/* Subtle cursor-following brand glow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.active ? 1 : 0,
          background: `radial-gradient(120px circle at ${spot.x}px ${spot.y}px, ${spec.glow}, transparent 75%)`,
        }}
      />

      {/* Kedar-inspired micro deliverable tag sliding up cleanly on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0.5 right-1.5 z-20 translate-y-2 rounded bg-[var(--bg-sunk)] px-1.5 py-px font-mono text-[8px] font-medium text-[var(--live)] opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100"
      >
        {spec.roleTag}
      </span>

      <div className="relative z-10 flex items-center justify-center gap-2">
        {spec.glyph === "sc" && (
          <svg
            viewBox="0 0 218 48"
            className="h-7 w-auto shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
            style={{ color: "var(--brand-sc)" }}
            fill="none"
            role="img"
            aria-label="SmartConnect Technologies"
          >
            <g className="origin-[28px_24px] transition-transform duration-300 group-hover:-rotate-[10deg] group-hover:scale-105">
              <path
                d="M36.5 14.5C32.2 10.6 26.2 9.4 20.6 11.1C12.2 13.7 7.6 21.8 10.1 29.4C12.5 36.8 21.2 40.3 29.8 37.5C33.4 36.3 36.4 34.1 38.5 31.3"
                stroke="currentColor"
                strokeWidth="6.4"
                strokeLinecap="round"
              />
              <path
                d="M27.5 18.2L40.5 16.5L36.2 7.2"
                stroke="currentColor"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
            <path d="M46.2 7.2H54.4L50.8 29.5H44.6L46.2 7.2Z" fill="currentColor" />
            <path d="M43.8 33.4H50.8L49.9 39.2H42.9L43.8 33.4Z" fill="currentColor" />
            <text
              x="64"
              y="23"
              fill="currentColor"
              fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
              fontSize="21"
              fontWeight="700"
              letterSpacing="-0.5"
            >
              smartconnect
            </text>
            <text
              x="65"
              y="39"
              fill="currentColor"
              fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
              fontSize="13.5"
              fontWeight="400"
              letterSpacing="3.5"
            >
              technologies
            </text>
          </svg>
        )}

        {spec.glyph === "av" && (
          <svg
            viewBox="0 0 210 54"
            className="h-8 w-auto shrink-0"
            fill="none"
            role="img"
            aria-label="Avanse Financial Services"
          >
            <g transform="skewX(-10)">
              <text
                x="16"
                y="38"
                fill="var(--text)"
                fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
                fontSize="30"
                fontWeight="500"
                letterSpacing="0.8"
              >
                AVANSE
              </text>
            </g>
            {/* Wing lifts subtly forward on hover */}
            <g className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-1">
              <path d="M126 14L142 3H157L141 14Z" fill="#5bd5d8" />
              <path d="M141 14L157 3L158 17L146 27Z" fill="#0d6e75" />
              <path d="M141 14L157 3L146 27L140 16Z" fill="#1aa2aa" />
            </g>
            <g transform="skewX(-8)">
              <text
                x="130"
                y="39"
                fill="var(--text-2)"
                fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
                fontSize="8.8"
                fontWeight="600"
                letterSpacing="1.1"
              >
                FINANCIAL
              </text>
              <text
                x="130"
                y="49"
                fill="var(--text-2)"
                fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
                fontSize="8.8"
                fontWeight="600"
                letterSpacing="1.1"
              >
                SERVICES
              </text>
            </g>
          </svg>
        )}

        {spec.glyph === "jx" && (
          <svg
            viewBox="0 0 80 80"
            className="h-10 w-10 shrink-0 rounded-[2px] transition-transform duration-300 ease-out group-hover:-rotate-3 group-hover:scale-105"
            role="img"
            aria-label="Jain Info-X"
          >
            <rect width="80" height="80" fill="#73b7b5" />
            <text
              x="73"
              y="53"
              textAnchor="end"
              fill="#141d1d"
              fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
              fontSize="16"
              fontWeight="500"
              letterSpacing="0.5"
            >
              JAIN
            </text>
            <text
              x="73"
              y="71"
              textAnchor="end"
              fill="#141d1d"
              fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
              fontSize="16"
              fontWeight="500"
              letterSpacing="0.4"
            >
              INFO-X
            </text>
          </svg>
        )}

        {spec.glyph === "ts" && (
          <svg
            viewBox="0 0 156 54"
            className="h-8 w-auto shrink-0"
            fill="none"
            role="img"
            aria-label="Tech Sierra"
          >
            <g className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-[1.04]">
              <path d="M8 6H48V11H8V6Z" fill="#06a5c4" />
              <path d="M8 14H22V25H17V19H8V14Z" fill="#06a5c4" />
              <path d="M25.5 14H30.5V25H25.5V14Z" fill="#06a5c4" />
              <path d="M34 14H48V19H39V25H34V14Z" fill="#06a5c4" />
              <path
                d="M17 28H39V32.5H22V36H39V48H17V43.5H34V40.5H17V28Z"
                fill="#06a5c4"
              />
            </g>
            <text
              x="57"
              y="24"
              fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
              fontSize="21"
              fontWeight="700"
              letterSpacing="0.4"
            >
              <tspan fill="var(--text)">TE</tspan>
              <tspan fill="#06a5c4">C</tspan>
              <tspan fill="var(--text)">H</tspan>
            </text>
            <text
              x="57"
              y="47"
              fontFamily="var(--font-hanken-grotesk), system-ui, sans-serif"
              fontSize="21"
              fontWeight="700"
              letterSpacing="0.3"
            >
              <tspan fill="var(--text)">SIERR</tspan>
              <tspan fill="#06a5c4">A</tspan>
            </text>
          </svg>
        )}

        {spec.glyph === "md" && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <img
              src="/logos/motodock-mark.png"
              alt="MotoDock emblem"
              className="h-6 w-auto shrink-0 object-contain transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:scale-110 sm:h-7"
            />
            <div className="flex min-w-0 flex-col leading-none">
              <div className="flex items-center font-sans text-[15px] font-black tracking-tight sm:text-[17px]">
                <span className="text-[var(--text)]">Moto</span>
                <span style={{ color: "var(--brand-md)" }}>Dock</span>
              </div>
              <span
                className="mt-0.5 whitespace-nowrap font-sans text-[4.8px] font-bold uppercase tracking-[0.04em] sm:text-[5.5px]"
                style={{ color: "var(--brand-md)" }}
              >
                Smarter Workshops. Stronger Business.
              </span>
            </div>
          </div>
        )}

        {spec.glyph === "as" && (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 510 108"
            className="h-6 w-auto max-w-full shrink-0 sm:h-7"
            role="img"
            aria-label="ApnaSplit"
          >
            <g transform="translate(0.000 17.000) scale(1.2333333) translate(-24 -24)">
              <path
                fill="#FFB629"
                d="M60.726 33.936C60.726 38.028 57.408 41.346 53.316 41.346C49.224 41.346 45.906 38.028 45.906 33.936C45.906 29.844 49.224 26.526 53.316 26.526C57.408 26.526 60.726 29.844 60.726 33.936ZM33.138 45.906C33.48 41.004 37.47 37.356 42.03 36.672C43.284 36.444 43.968 37.698 44.538 38.838C47.16 42.486 51.72 44.652 56.394 42.6L58.218 42.03C59.814 41.574 60.84 42.942 59.928 44.082C54.456 48.756 47.274 51.492 39.522 50.238L35.418 49.782C33.708 49.554 32.91 48.186 33.138 45.906ZM66.54 26.412C67.338 26.64 67.68 27.438 67.224 28.464L64.83 33.708C64.488 34.62 63.576 34.962 62.778 34.62C61.98 34.278 61.752 33.48 62.094 32.568L64.602 27.324C64.944 26.412 65.742 26.07 66.54 26.412ZM71.898 32.34Q73.038 31.77 74.064 32.796Q74.976 33.822 74.064 34.734L69.39 38.61Q68.364 39.408 67.452 38.496Q66.54 37.584 67.452 36.672L71.898 32.34Z"
              />
              <path
                fill="#087CFF"
                d="M40.206 57.42C40.206 61.449 36.939 64.716 32.91 64.716C28.881 64.716 25.614 61.449 25.614 57.42C25.614 53.391 28.881 50.124 32.91 50.124C36.939 50.124 40.206 53.391 40.206 57.42ZM32.226 68.136Q31.542 66.654 32.91 66.312C37.014 66.312 40.32 64.602 41.346 61.41C42.486 57.99 41.346 53.316 39.864 50.238C39.522 49.44 39.864 49.212 40.776 49.554C44.88 51.834 46.476 56.052 46.476 60.726C46.476 68.364 51.15 71.67 59.586 75.204C61.182 75.888 60.84 77.37 59.472 77.826C50.58 80.904 40.662 79.422 34.962 73.266C33.708 71.898 32.682 69.846 32.226 68.136Z"
              />
              <path
                fill="#FF4966"
                d="M81.474 61.296C81.474 65.514 78.054 68.934 73.836 68.934C69.618 68.934 66.198 65.514 66.198 61.296C66.198 57.078 69.618 53.658 73.836 53.658C78.054 53.658 81.474 57.078 81.474 61.296ZM61.41 39.18C66.768 40.548 71.556 45.222 74.862 50.352C75.432 51.15 74.862 52.176 73.836 52.176C69.618 52.176 66.54 55.14 65.856 59.016C64.944 64.032 68.478 67.566 72.468 69.504C73.95 70.188 74.064 71.556 72.468 72.468C66.996 75.774 60.726 75.432 55.938 72.81C54 71.784 53.43 70.302 54.57 68.25C57.762 62.892 61.866 58.788 63.348 53.202C64.602 49.098 63.234 44.424 60.27 41.802C59.472 41.004 59.928 38.838 61.41 39.18Z"
              />
              {/* Center lightning bolt tilts & sparks on hover */}
              <path
                className="origin-[55px_57px] transition-transform duration-300 ease-out group-hover:-rotate-12 group-hover:scale-125"
                style={{ fill: "var(--brand-as-bolt)" }}
                d="M56.964 48.87Q57.648 47.958 58.446 48.756Q58.902 49.212 58.56 50.124L57.192 54.228Q56.964 55.14 57.762 55.482L59.928 56.622Q60.954 57.192 60.27 58.218L54 64.716Q52.746 66.084 51.606 65.172Q51.264 64.716 51.492 63.918L53.202 59.928Q53.544 59.13 52.746 58.674L49.896 57.078Q48.642 56.394 49.668 55.254L56.964 48.87Z"
              />
            </g>
            <g
              style={{ fill: "var(--text)" }}
              transform="translate(112.000 81.000) scale(0.08600000 -0.08600000)"
            >
              <path
                transform="translate(0.000 0)"
                d="M10.5 0 285.75 709H458.75L731.25 0H544.25L339 595.5H403.5L194 0ZM178 123.75V265.75H569.25V123.75Z"
              />
              <path
                transform="translate(724.000 0)"
                d="M342 -10Q295.25 -10 255.25 6.75Q215.25 23.5 188.875 53.25Q162.5 83 156.5 121.5V360Q162.5 398.5 189 430.125Q215.5 461.75 255.424 480.375Q295.348 499 342 499Q413 499 467 466.25Q521 433.5 551.5 375.875Q582 318.25 582 244.25Q582 170.5 551.5 113.25Q521 56 467 23Q413 -10 342 -10ZM50.5 -207.5V489H225V366.346L196.25 247.5L221.25 128.5V-207.5ZM309.425 145Q338.031 145 359.766 157.875Q381.5 170.75 393.75 193.301Q406 215.853 406 244.777Q406 274 393.75 296.125Q381.5 318.25 359.949 331.125Q338.398 344 310.449 344Q282.5 344 260.88 331.364Q239.261 318.728 227.13 296.385Q215 274.041 215 244.599Q215 215.75 226.75 193.25Q238.5 170.75 260.125 157.875Q281.75 145 309.425 145Z"
              />
              <path
                transform="translate(1309.000 0)"
                d="M367.5 0V276.25Q367.5 310 347.5 329.375Q327.5 348.75 296.811 348.75Q275.936 348.75 259.593 340Q243.25 331.25 234.125 314.875Q225 298.5 225 276.25L157.25 307.75Q157.25 366.5 183.125 409.375Q209 452.25 254.474 475.625Q299.948 499 357.599 499Q410.75 499 452.375 474.5Q494 450 518 408.75Q542 367.5 542 316V0ZM50.5 0V489H225V0Z"
              />
              <path
                transform="translate(1874.000 0)"
                d="M254.5 -10Q186.5 -10 133.625 23Q80.75 56 50.625 113.25Q20.5 170.5 20.5 244.25Q20.5 318.25 50.625 375.875Q80.75 433.5 133.625 466.25Q186.5 499 254.5 499Q300.5 499 338.5 482.25Q376.5 465.5 401.125 435.75Q425.75 406 431 367.5V121.5Q425.75 83 401.25 53.25Q376.75 23.5 338.625 6.75Q300.5 -10 254.5 -10ZM292 145Q335 145 361.25 172.875Q387.5 200.75 387.5 244.5Q387.5 274 375.75 296.125Q364 318.25 342.5 331.125Q321 344 292.75 344Q264.75 344 243.25 331.125Q221.75 318.25 209.125 295.75Q196.5 273.25 196.5 244.5Q196.5 215.75 208.75 193.25Q221 170.75 242.875 157.875Q264.75 145 292 145ZM381.25 0V131.25L406.25 250.5L381.25 368.75V489H552V0Z"
              />
            </g>
            <g
              style={{ fill: "var(--brand-as-split)" }}
              transform="translate(325.452 81.000) scale(0.08600000 -0.08600000)"
            >
              <path
                transform="translate(0.000 0)"
                d="M284.5 -11.5Q195.5 -11.5 130.375 15.875Q65.25 43.25 11 101.25L124.25 214.5Q160.75 176.25 203 155.75Q245.25 135.25 297.5 135.25Q342.75 135.25 367.125 150.625Q391.5 166 391.5 193Q391.5 218.25 373.5 234.625Q355.5 251 326 263.25Q296.5 275.5 261 287.375Q225.5 299.25 190.375 315.625Q155.25 332 125.75 355.875Q96.25 379.75 78.25 415.875Q60.25 452 60.25 505.25Q60.25 572.5 92.625 620.875Q125 669.25 183 694.875Q241 720.5 317.75 720.5Q395 720.5 460 694.625Q525 668.75 567.25 623L453.25 509.75Q421 542.25 388.125 558Q355.25 573.75 315.5 573.75Q279.25 573.75 258 561Q236.75 548.25 236.75 523.75Q236.75 500 254.75 485Q272.75 470 302.25 458.375Q331.75 446.75 367.25 434.75Q402.75 422.75 437.875 406.625Q473 390.5 502.5 365.5Q532 340.5 550 302.75Q568 265 568 210.5Q568 105.25 493.25 46.875Q418.5 -11.5 284.5 -11.5Z"
              />
              <path
                transform="translate(578.000 0)"
                d="M342 -10Q295.25 -10 255.25 6.75Q215.25 23.5 188.875 53.25Q162.5 83 156.5 121.5V360Q162.5 398.5 189 430.125Q215.5 461.75 255.424 480.375Q295.348 499 342 499Q413 499 467 466.25Q521 433.5 551.5 375.875Q582 318.25 582 244.25Q582 170.5 551.5 113.25Q521 56 467 23Q413 -10 342 -10ZM50.5 -207.5V489H225V366.346L196.25 247.5L221.25 128.5V-207.5ZM309.425 145Q338.031 145 359.766 157.875Q381.5 170.75 393.75 193.301Q406 215.853 406 244.777Q406 274 393.75 296.125Q381.5 318.25 359.949 331.125Q338.398 344 310.449 344Q282.5 344 260.88 331.364Q239.261 318.728 227.13 296.385Q215 274.041 215 244.599Q215 215.75 226.75 193.25Q238.5 170.75 260.125 157.875Q281.75 145 309.425 145Z"
              />
              <path transform="translate(1163.000 0)" d="M50.5 0V729H225V0Z" />
              <path
                transform="translate(1421.000 0)"
                d="M50 0V489H224.5V0ZM137.25 545.5Q98 545.5 72 572.375Q46 599.25 46 638.5Q46 677.75 72 704.625Q98 731.5 137.25 731.5Q177.5 731.5 203 704.625Q228.5 677.75 228.5 638.5Q228.5 599.25 203 572.375Q177.5 545.5 137.25 545.5Z"
              />
              <path
                transform="translate(1678.000 0)"
                d="M117.5 0V690.5H292V0ZM10 344V489H399.5V344Z"
              />
            </g>
          </svg>
        )}

        {(spec.glyph === "hf" || spec.glyph === "lg") && (
          <>
            {spec.glyph === "hf" && (
              <span
                className="inline-block h-3.5 w-3.5 shrink-0 rounded-sm border-2 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110"
                style={{ borderColor: spec.accent }}
              />
            )}
            {spec.glyph === "lg" && (
              <span
                className="flex size-4 shrink-0 items-center justify-center rounded-full text-[8px] font-bold text-white transition-transform duration-300 group-hover:scale-110"
                style={{ backgroundColor: spec.accent }}
              >
                LG
              </span>
            )}
            <span className="truncate font-display text-[13px] font-semibold tracking-tight text-[var(--text)]">
              {spec.label}
            </span>
          </>
        )}
      </div>
    </motion.button>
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

  const sectionRef = useRef<HTMLElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const [listAnimateRef] = useAutoAnimate<HTMLDivElement>({ duration: 320 });

  useGSAP(
    () => {
      const rule = dividerRef.current;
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
      ref={sectionRef}
      id="work"
      className="scroll-mt-24 border-t border-[var(--line)] py-20 sm:py-28"
    >
      {/* Floating Cursor-Following Square Project Preview Popup + Kedar Rotating Orbital Ring */}
      <AnimatePresence>
        {hoveredRow && (
          <motion.div
            key={hoveredRow.key}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.88, rotate: -4 }}
            animate={{ opacity: 1, scale: 1, rotate: -1 }}
            exit={{ opacity: 0, scale: 0.88, rotate: 2 }}
            transition={{ duration: 0.34, ease: [0.2, 0.8, 0.2, 1] }}
            style={{ x: smoothX, y: smoothY }}
            className="pointer-events-none fixed left-0 top-0 z-50 only-md-up block size-[216px]"
          >
            {/* Dashed orbital telemetry halo rotating behind the preview frame */}
            <motion.svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="pointer-events-none absolute -inset-4 size-[248px] text-[var(--live)] opacity-45"
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
              fill="none"
            >
              <circle
                cx="120"
                cy="120"
                r="116"
                stroke="currentColor"
                strokeWidth="1"
                strokeDasharray="6 8"
              />
            </motion.svg>

            <div className="relative size-full overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] p-1.5 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.52)]">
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
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        {/* Heading: "Selected work." + @number-flow/react dynamic rolling project counter */}
        <div className="flex items-end justify-between gap-4">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] sm:text-[3.1rem]"
          >
            <span className="text-[var(--text)]">Selected </span>
            <span className="text-[var(--text-3)]">work.</span>
          </motion.h2>

          <span className="num inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1 font-mono text-[11px] tabular-nums text-[var(--text-2)]">
            <span className="size-1.5 rounded-[1px] bg-[var(--live)]" aria-hidden="true" />
            <span>Showing</span>
            <NumberFlow
              value={rowsToRender.length}
              format={{ minimumIntegerDigits: 2 }}
              className="font-bold text-[var(--text)]"
            />
          </span>
        </div>

        {/* Hairline Editorial Index Table with @formkit/auto-animate list choreography */}
        <div
          ref={listAnimateRef}
          className="mt-12 divide-y divide-[var(--line)] border-y border-[var(--line)]"
          onMouseLeave={() => setHoveredRow(null)}
        >
          {rowsToRender.map((row, idx) => (
            <motion.button
              key={row.key}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.42, delay: idx * 0.055, ease: [0.22, 1, 0.36, 1] }}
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
            </motion.button>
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

        {/* "Engineered for" Interactive Animated Brand Logo Tiles with GSAP Divider Draw */}
        <div className="relative mt-16 pt-12">
          <div
            ref={dividerRef}
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-px bg-[var(--line)]"
          />
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:gap-10">
          <span className="w-32 shrink-0 text-xs text-[var(--text-3)] md:pt-3">
            Engineered for
          </span>

          <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
            {BRAND_TILES.map((spec, idx) => (
              <BrandTile
                key={spec.glyph}
                spec={spec}
                index={idx}
                onActivate={() => {
                  playTactileClick(soundEnabled, 740);
                  if (spec.projectId) {
                    onSelectProject(spec.projectId);
                  } else if (spec.scrollTarget) {
                    document
                      .querySelector(spec.scrollTarget)
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }
                }}
              />
            ))}
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
