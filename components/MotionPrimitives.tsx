"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { annotate } from "rough-notation";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * Editorial blur-to-focus reveal
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      className={`${className} reveal`}
      initial={{ opacity: 0, y: 20, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-linked 3D perspective unfold container (Aceternity ContainerScroll style):
 * Rotates tilted showcase window smoothly into flat view 1:1 as you scroll.
 */
export function ScrollUnfoldFrame({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.95", "center 0.55"],
  });

  const rotateX = useSpring(useTransform(scrollYProgress, [0, 1], [11, 0]), {
    stiffness: 180,
    damping: 26,
  });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.94, 1]), {
    stiffness: 180,
    damping: 26,
  });
  const y = useSpring(useTransform(scrollYProgress, [0, 1], [28, 0]), {
    stiffness: 180,
    damping: 26,
  });

  return (
    <div ref={ref} style={{ perspective: 1300 }} className={className}>
      <motion.div style={{ rotateX, scale, y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Masked staggered word reveal for hero display headline
 */
export function WordMask({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={`inline-block overflow-hidden align-bottom ${className}`}>
      <motion.span
        className="inline-block"
        initial={{ y: "35%", opacity: 0.7 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{
          duration: 0.5,
          delay,
          ease: [0.16, 1, 0.3, 1],
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Magnetic attraction wrapper for primary CTAs
 */
export function MagneticWrap({
  children,
  className = "",
  strength = 0.24,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 260, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 260, damping: 18, mass: 0.4 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x, y }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle 3D perspective tilt matte for interactive showcase windows
 */
export function PerspectiveMatte({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [2.4, -2.4]), {
    stiffness: 200,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-2.4, 2.4]), {
    stiffness: 200,
    damping: 22,
  });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Cursor-tracking warm editorial glow card
 */
export function SpotlightCard({
  children,
  className = "",
  onClick,
  ariaPressed,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  ariaPressed?: boolean;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const [coords, setCoords] = useState({ x: -200, y: -200, active: false });

  const handleMove = (e: MouseEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-pressed={ariaPressed}
      onMouseMove={handleMove}
      onMouseLeave={() => setCoords((prev) => ({ ...prev, active: false }))}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2 }}
      className={`relative overflow-hidden ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords.active ? 1 : 0,
          background: `radial-gradient(240px circle at ${coords.x}px ${coords.y}px, rgba(29, 78, 216, 0.09), transparent 72%)`,
        }}
      />
      <div className="relative z-10 flex h-full w-full flex-col justify-between">
        {children}
      </div>
    </motion.button>
  );
}

/**
 * Animated tabular counter that counts up when scrolled into view
 */
export function AnimatedMetricValue({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!isInView) return;
    const match = value.match(/^([^0-9.]*)(\d+(?:\.\d+)?)(.*)$/);
    if (!match) {
      setDisplay(value);
      return;
    }

    const [, prefix, numStr, suffix] = match;
    const target = parseFloat(numStr);
    const decimals = numStr.includes(".") ? numStr.split(".")[1].length : 0;
    const duration = 900;
    const start = performance.now();

    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = (target * eased).toFixed(decimals);
      setDisplay(`${prefix}${current}${suffix}`);
      if (t < 1) raf = requestAnimationFrame(step);
      else setDisplay(value);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isInView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {display}
    </span>
  );
}

/**
 * Smoothly interpolated INR number for live sliders
 */
export function SpringCurrency({
  amount,
  className = "",
}: {
  amount: number;
  className?: string;
}) {
  const [shown, setShown] = useState(amount);
  const prevRef = useRef(amount);

  useEffect(() => {
    const startVal = prevRef.current;
    const diff = amount - startVal;
    if (diff === 0) return;

    const start = performance.now();
    const duration = 320;
    let raf = 0;

    const step = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = Math.round(startVal + diff * eased);
      setShown(next);
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        prevRef.current = amount;
        setShown(amount);
      }
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [amount]);

  const formatted = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(shown);

  return <span className={`tabular-nums ${className}`}>{formatted}</span>;
}

/**
 * Hand-drawn animated marker / underline highlight powered by rough-notation
 * (sanskritipamnani.vercel.app + harsshhh.com editorial highlight sweeps).
 */
export function RoughHighlight({
  children,
  type = "highlight",
  color = "#dbeafe",
  strokeWidth = 2,
  delay = 350,
  immediate = false,
  className = "",
}: {
  children: ReactNode;
  type?: "highlight" | "underline" | "box" | "circle" | "bracket";
  color?: string;
  strokeWidth?: number;
  delay?: number;
  immediate?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const shouldShow = immediate || inView;

  useEffect(() => {
    const el = ref.current;
    if (!el || !shouldShow) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const annotation = annotate(el, {
      type,
      color,
      strokeWidth,
      multiline: true,
      iterations: 2,
      padding: type === "highlight" ? [2, 5] : [1, 3],
      animationDuration: reduced ? 0 : 650,
    });

    const t = setTimeout(() => {
      annotation.show();
    }, reduced ? 0 : delay);

    return () => {
      clearTimeout(t);
      annotation.remove();
    };
  }, [shouldShow, type, color, strokeWidth, delay]);

  return (
    <span ref={ref} className={`relative z-0 inline ${className}`}>
      {children}
    </span>
  );
}

/**
 * Figma-style 4-corner bounding selection frame + floating cursor pill on hover
 * (adapted directly from harsshhh.com).
 */
export function FigmaFrameHover({
  children,
  label = "Inspect",
  className = "",
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMove}
      className={`group/figma relative ${className}`}
    >
      {children}

      {/* Figma Selection Perimeter & Corner Handles (pointer-events-none, desktop fine pointer) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -inset-1.5 z-20 hidden rounded-[28px] border border-signal/65 transition-opacity duration-200 lg:block ${
          hovered ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="absolute -left-1 -top-1 h-2 w-2 border border-signal bg-white" />
        <span className="absolute -right-1 -top-1 h-2 w-2 border border-signal bg-white" />
        <span className="absolute -bottom-1 -left-1 h-2 w-2 border border-signal bg-white" />
        <span className="absolute -bottom-1 -right-1 h-2 w-2 border border-signal bg-white" />
      </div>

      {/* Floating Cursor Pill */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.14 }}
            style={{ left: pos.x + 16, top: pos.y + 16 }}
            className="pointer-events-none absolute z-30 hidden items-center gap-1.5 rounded-full bg-ink px-2.5 py-1 font-mono text-[10px] font-semibold text-white shadow-lg lg:inline-flex"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#60a5fa]" />
            <span>{label}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
