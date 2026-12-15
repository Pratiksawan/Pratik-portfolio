"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Inertial scroll controller powered by Lenis synced to GSAP's RAF ticker
 * and ScrollTrigger, automatically respecting prefers-reduced-motion and modals.
 */
export default function SmoothScroll({ paused }: { paused?: boolean }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced) {
      const lenis = new Lenis({
        lerp: 0.11,
        smoothWheel: true,
        wheelMultiplier: 1,
      });
      lenisRef.current = lenis;

      lenis.on("scroll", ScrollTrigger.update);

      const tick = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      ScrollTrigger.refresh();

      const onHashClick = (event: MouseEvent) => {
        if (paused) return;
        const target = event.target as HTMLElement | null;
        const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
        if (!anchor) return;
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const dest = document.querySelector(href) as HTMLElement | null;
        if (dest) {
          event.preventDefault();
          lenis.scrollTo(dest, { offset: -72, duration: 1.05 });
        }
      };

      document.addEventListener("click", onHashClick);
      return () => {
        document.removeEventListener("click", onHashClick);
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    }

    ScrollTrigger.refresh();
    return undefined;
  }, []);

  useEffect(() => {
    if (!lenisRef.current) return;
    if (paused) lenisRef.current.stop();
    else lenisRef.current.start();
  }, [paused]);

  return null;
}
