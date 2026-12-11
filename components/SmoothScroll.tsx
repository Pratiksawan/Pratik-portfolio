"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Preserves crisp native wheel & trackpad scrolling across every browser/webview
 * (including embedded IDE preview frames) while routing internal anchor links
 * smoothly and syncing GSAP ScrollTrigger geometry.
 */
export default function SmoothScroll({ paused }: { paused?: boolean }) {
  useEffect(() => {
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
        const top = dest.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top, behavior: "smooth" });
      }
    };

    document.addEventListener("click", onHashClick);
    return () => {
      document.removeEventListener("click", onHashClick);
    };
  }, [paused]);

  return null;
}
