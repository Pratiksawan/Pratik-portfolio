"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { annotate } from "rough-notation";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { MagneticWrap } from "@/components/MotionPrimitives";
import { useSite } from "@/components/SiteContext";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

export default function HeroAmajaying() {
  const { soundEnabled } = useSite();

  const heroRef = useRef<HTMLElement>(null);
  const artboardRef = useRef<HTMLDivElement>(null);
  const inCodeRef = useRef<HTMLAnchorElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!artboardRef.current) return;
      const marks = artboardRef.current.querySelectorAll("[data-crop-mark]");
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          marks,
          { opacity: 0, scale: 0.72 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.55,
            stagger: 0.08,
            ease: "power3.out",
          },
        );
      });
    },
    { scope: heroRef },
  );

  useEffect(() => {
    const el = inCodeRef.current;
    if (!el || prefersReducedMotion) return;
    let annotation: ReturnType<typeof annotate> | null = null;
    const timer = window.setTimeout(() => {
      if (!inCodeRef.current) return;
      annotation = annotate(inCodeRef.current, {
        type: "underline",
        color: "#3ccf65",
        strokeWidth: 2.6,
        padding: 3,
        iterations: 2,
        animationDuration: 720,
      });
      annotation.show();
    }, 320);
    return () => {
      window.clearTimeout(timer);
      annotation?.remove();
    };
  }, [prefersReducedMotion]);

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const posterTiltX = useSpring(pointerX, { stiffness: 110, damping: 24, mass: 0.6 });
  const posterTiltY = useSpring(pointerY, { stiffness: 110, damping: 24, mass: 0.6 });

  const handlePointerMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * -12);
    pointerY.set(ny * -7);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });

  // Rich cinematic multi-layer scroll parallax: backdrop sinks & scales, foreground rises & fades softly
  const posterY = useTransform(smoothScroll, [0, 1], [0, 115]);
  const posterScale = useTransform(smoothScroll, [0, 1], [1.01, 1.12]);
  const posterOpacity = useTransform(smoothScroll, [0, 0.85, 1], [1, 0.52, 0.18]);
  const spotlightScale = useTransform(smoothScroll, [0, 1], [1, 1.24]);
  const foregroundY = useTransform(smoothScroll, [0, 1], [0, -44]);
  const foregroundOpacity = useTransform(smoothScroll, [0, 0.72, 1], [1, 0.85, 0.15]);

  return (
    <section
      ref={heroRef}
      id="home"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      className="relative flex min-h-[84vh] flex-col justify-center overflow-hidden bg-[#120304] pt-16 pb-16 text-[#efebe4] sm:min-h-[88vh] sm:pt-28 sm:pb-20"
    >
      {/* LAYER 1: Ambient Crimson Spotlight & Atmospheric Halo Behind Full Poster */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { scale: spotlightScale }}
        className="pointer-events-none absolute inset-0"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 85% 90% at 72% 44%, #7a0c10 0%, #440608 42%, #190405 74%, #100304 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              "radial-gradient(rgba(245, 219, 182, 0.2) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
      </motion.div>

      {/* LAYER 2: Full-Bleed Scroll-Parallax Poster Backdrop */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : { y: posterY, scale: posterScale, opacity: posterOpacity }
        }
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {/* Soft atmospheric fill across hero backdrop */}
        <img
          src="/pratik-poster.jpg"
          alt=""
          className="absolute inset-0 h-full w-full scale-125 object-cover object-center opacity-25 blur-2xl"
        />

        {/* Hero Full-Height Crisp Poster Art Positioned Harmoniously Across Viewports With Seamless Edge Feather + Subtle Mouse Depth */}
        <motion.img
          src="/pratik-poster.jpg"
          alt="Pratik Sawant — Software Developer"
          style={
            prefersReducedMotion
              ? undefined
              : { x: posterTiltX, y: posterTiltY }
          }
          className="
            hero-poster-mask absolute right-0 top-12 h-[370px] w-full object-cover object-[50%_14%] opacity-95 will-change-transform
            sm:-top-6 sm:right-[max(0px,calc(50%-820px))] sm:aspect-square sm:h-[calc(100%+1.5rem)] sm:w-auto sm:max-w-full sm:object-cover sm:object-[54%_18%]
          "
        />

        {/* Rich Gradient Scrim Guaranteeing Effortless Contrast Under Foreground Text */}
        <div
          className="only-sm-up pointer-events-none absolute inset-0 block"
          style={{
            background:
              "linear-gradient(90deg, rgba(16,3,4,0.96) 0%, rgba(20,4,5,0.88) 34%, rgba(28,5,6,0.52) 54%, rgba(16,3,4,0.1) 78%, rgba(16,3,4,0.35) 100%)",
          }}
        />
        {/* Mobile Scrim: shows unobstructed portrait & poster on top, fading cleanly into dark scrim below */}
        <div
          className="only-below-sm pointer-events-none absolute inset-0 block"
          style={{
            background:
              "linear-gradient(180deg, rgba(16,3,4,0.22) 0px, rgba(16,3,4,0.06) 110px, rgba(16,3,4,0.18) 265px, rgba(16,3,4,0.9) 365px, rgba(16,3,4,0.98) 430px, #120304 100%)",
          }}
        />
      </motion.div>

      {/* Smooth Bottom Vignette Blending Cleanly Into Portfolio Theme Background (--bg) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
        style={{
          background:
            "linear-gradient(to bottom, transparent 0%, var(--bg) 100%)",
        }}
      />

      {/* Kedar-inspired Artboard Crop Marks & Anchors Framing Desktop Crimson Stage */}
      <div
        ref={artboardRef}
        aria-hidden="true"
        className="only-md-up pointer-events-none absolute inset-x-0 top-20 bottom-8 z-10 mx-auto max-w-[1360px] px-6"
      >
        <div
          data-crop-mark
          className="absolute left-6 top-0 size-4 border-l border-t border-[#f5dbb6]/35"
        >
          <span className="absolute -left-1 -top-1 size-1.5 bg-[#f5dbb6]/65" />
        </div>
        <div
          data-crop-mark
          className="absolute right-6 top-0 size-4 border-r border-t border-[#f5dbb6]/35"
        >
          <span className="absolute -right-1 -top-1 size-1.5 bg-[#f5dbb6]/65" />
        </div>
        <div
          data-crop-mark
          className="absolute bottom-0 left-6 size-4 border-b border-l border-[#f5dbb6]/35"
        >
          <span className="absolute -bottom-1 -left-1 size-1.5 bg-[#f5dbb6]/65" />
        </div>
        <div
          data-crop-mark
          className="absolute bottom-0 right-6 size-4 border-b border-r border-[#f5dbb6]/35"
        >
          <span className="absolute -bottom-1 -right-1 size-1.5 bg-[#f5dbb6]/65" />
        </div>
      </div>

      {/* LAYER 3: Foreground Editorial Copy & Actions Directly On Top of the Rich Backdrop */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { y: foregroundY, opacity: foregroundOpacity }
        }
        className="relative z-10 mx-auto my-auto w-full max-w-[1040px] px-5 pt-[310px] sm:px-8 sm:pt-8"
      >
        <div className="max-w-[560px]">
          {/* Availability Pill with Kedar-style stepped pixel status square */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#f5dbb6]/25 bg-black/45 px-3 py-1 text-[11px] text-[#f5dbb6] backdrop-blur-md sm:px-3.5 sm:py-1.5 sm:text-xs"
          >
            <motion.span
              aria-hidden="true"
              animate={
                prefersReducedMotion
                  ? undefined
                  : { opacity: [1, 0.25, 1] }
              }
              transition={{ duration: 1.5, repeat: Infinity, times: [0, 0.5, 1] }}
              className="size-1.5 shrink-0 rounded-[1px] bg-[#3ccf65]"
            />
            <span>Open to select senior roles: AI &amp; full-stack engineering</span>
          </motion.div>

          {/* Primary Headline Layer Over Crimson-Gold Backdrop */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 font-display text-[2.35rem] font-extrabold leading-[1.03] tracking-[-0.035em] text-[#fff8ee] drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] sm:text-[3.35rem] lg:text-[3.8rem]"
          >
            I started with{" "}
            <span className="whitespace-nowrap text-[#f5dbb6]">
              MERN APIs.
            </span>{" "}
            Now I ship AI products{" "}
            <a
              ref={inCodeRef}
              href="#work"
              onClick={() => playTactileClick(soundEnabled)}
              className={`relative inline-block whitespace-nowrap rounded-sm pb-1 transition-colors hover:text-[#f5dbb6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f5dbb6] ${
                prefersReducedMotion
                  ? "underline decoration-dotted decoration-[#3ccf65] decoration-[3px] underline-offset-[10px]"
                  : ""
              }`}
            >
              <span>in code.</span>
            </a>
          </motion.h1>

          {/* Concise Narrative Bio */}
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-[475px] text-pretty text-base leading-[1.65] text-[#ecdac5] drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)] sm:text-[17px]"
          >
            Based in{" "}
            <span className="underline decoration-[#f5dbb6]/40 underline-offset-4">
              Navi Mumbai
            </span>
            . I architect AI products and ship SaaS at{" "}
            <a
              href="https://motodock.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-medium text-[#fff8ee] underline decoration-[#f5dbb6]/50 underline-offset-4 transition-colors hover:text-[#f5dbb6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5dbb6]"
            >
              MotoDock
            </a>{" "}
            and{" "}
            <a
              href="https://www.apnasplit.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-sm font-medium text-[#fff8ee] underline decoration-[#f5dbb6]/50 underline-offset-4 transition-colors hover:text-[#f5dbb6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5dbb6]"
            >
              ApnaSplit
            </a>
            . Previously enterprise systems for Avanse &amp;{" "}
            <span className="underline decoration-[#f5dbb6]/40 underline-offset-4">
              Häfele
            </span>
            .
          </motion.p>

          {/* Champagne Gold Primary CTA + Frosted Dark LinkedIn Connect Action */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <MagneticWrap strength={0.18}>
              <a
                href="#work"
                onClick={() => playTactileClick(soundEnabled)}
                className="group inline-flex items-center gap-2 rounded-full bg-[#f5dbb6] px-6 py-3 text-[13.5px] font-bold text-[#1a0506] shadow-[0_14px_34px_-10px_rgba(245,219,182,0.45)] transition-all hover:scale-[1.02] hover:bg-[#fae7cb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5dbb6]"
              >
                <span>See my work</span>
                <ArrowRight
                  size={14}
                  strokeWidth={2.2}
                  className="transition-transform duration-300 group-hover:translate-x-0.5"
                />
              </a>
            </MagneticWrap>

            <MagneticWrap strength={0.18}>
              <a
                href={RESUME_DATA.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playTactileClick(soundEnabled, 780)}
                className="group inline-flex items-center gap-2 rounded-full border border-[#f5dbb6]/30 bg-black/50 px-5 py-3 text-[13.5px] font-medium text-[#fff8ee] backdrop-blur-md transition-colors hover:border-[#f5dbb6]/60 hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5dbb6]"
              >
                <span>Connect on LinkedIn</span>
                <ArrowUpRight
                  size={14}
                  strokeWidth={2}
                  className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>
            </MagneticWrap>
          </motion.div>
        </div>
      </motion.div>

      {/* Subtle Scroll Cue Anchored Bottom-Right on Desktop */}
      <motion.a
        href="#work"
        onClick={() => playTactileClick(soundEnabled)}
        style={prefersReducedMotion ? undefined : { opacity: foregroundOpacity }}
        className="only-md-up absolute bottom-8 right-12 z-20 inline-flex items-center gap-2 rounded-full border border-[#f5dbb6]/25 bg-black/45 px-3.5 py-1.5 font-mono text-[10.5px] text-[#f5dbb6]/85 backdrop-blur-md transition-colors hover:border-[#f5dbb6]/60 hover:text-[#fff8ee] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5dbb6]"
      >
        <span>Scroll</span>
        <motion.span
          aria-hidden="true"
          animate={prefersReducedMotion ? undefined : { y: [0, 3.5, 0] }}
          transition={{ duration: 1.7, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex"
        >
          <ArrowDown size={11} />
        </motion.span>
      </motion.a>
    </section>
  );
}
