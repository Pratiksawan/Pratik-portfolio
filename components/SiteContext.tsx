"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { MotionConfig as FramerMotionConfig } from "framer-motion";
import { MotionConfig } from "motion/react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { playArcReactorSwitch, playTactileClick } from "@/lib/sound";

export type ThemeMode = "dark" | "light";
export const TOTAL_EASTER_EGGS = 6;

interface PulseState {
  key: number;
  x: number;
  y: number;
  maxRadius: number;
  toLight: boolean;
}

interface SiteContextValue {
  mounted: boolean;
  theme: ThemeMode;
  toggleTheme: (e?: React.MouseEvent<HTMLElement>) => void;
  setTheme: (next: ThemeMode) => void;
  soundEnabled: boolean;
  toggleSound: () => void;
  inspectMode: boolean;
  toggleInspectMode: () => void;
  isCommandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
  workspaceOpen: boolean;
  setWorkspaceOpen: React.Dispatch<React.SetStateAction<boolean>>;
  agentMode: boolean;
  setAgentMode: (val: boolean) => void;
  pendingHash: string | null;
  navigateHomeHash: (hash: string) => void;
  clearPendingHash: () => void;
  discoveredEggs: string[];
  unlockEgg: (id: string) => void;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [theme, setThemeState] = useState<ThemeMode>("dark");
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [inspectMode, setInspectMode] = useState(false);
  const [isCommandOpen, setCommandOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [agentMode, setAgentModeState] = useState(false);
  const [pendingHash, setPendingHash] = useState<string | null>(null);
  const [discoveredEggs, setDiscoveredEggs] = useState<string[]>(["night-owl"]);
  const [arcPulse, setArcPulse] = useState<PulseState | null>(null);

  const pulseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const smoothTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inspectModeRef = useRef(inspectMode);
  const altActivatedRef = useRef(false);

  useEffect(() => {
    inspectModeRef.current = inspectMode;
  }, [inspectMode]);

  const unlockEgg = useCallback((id: string) => {
    setDiscoveredEggs((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = localStorage.getItem("ps-theme");
      if (saved === "light" || saved === "dark") {
        setThemeState(saved);
        document.documentElement.setAttribute("data-theme", saved);
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
      }
    } catch {
      document.documentElement.setAttribute("data-theme", "dark");
    }

    return () => {
      if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
      if (smoothTimerRef.current) clearTimeout(smoothTimerRef.current);
    };
  }, []);

  const commitThemeState = useCallback(
    (next: ThemeMode) => {
      setThemeState(next);
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("ps-theme", next);
      } catch {
        // ignore storage errors
      }
      if (next === "light") unlockEgg("daylight-edition");
    },
    [unlockEgg],
  );

  const applyTheme = useCallback(
    (next: ThemeMode, origin?: { x: number; y: number }) => {
      const toLight = next === "light";
      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const x = origin?.x ?? (typeof window !== "undefined" ? window.innerWidth / 2 : 720);
      const y = origin?.y ?? 36;
      const maxRadius =
        typeof window !== "undefined"
          ? Math.hypot(
              Math.max(x, window.innerWidth - x),
              Math.max(y, window.innerHeight - y),
            )
          : 1600;

      // Subtle glowing Arc Reactor shockwave ring along the transition frontier
      if (!prefersReducedMotion) {
        if (pulseTimerRef.current) clearTimeout(pulseTimerRef.current);
        setArcPulse({ key: Date.now(), x, y, maxRadius, toLight });
        pulseTimerRef.current = setTimeout(() => {
          setArcPulse(null);
          pulseTimerRef.current = null;
        }, 780);
      }

      const startVT =
        typeof document !== "undefined"
          ? (
              document as Document & {
                startViewTransition?: (cb: () => void) => {
                  ready: Promise<void>;
                  finished: Promise<void>;
                };
              }
            ).startViewTransition
          : undefined;

      if (startVT && !prefersReducedMotion) {
        const transition = startVT.call(document, () => {
          flushSync(() => {
            commitThemeState(next);
          });
        });

        void transition.ready
          .then(() => {
            document.documentElement.animate(
              {
                clipPath: [
                  `circle(0px at ${x}px ${y}px)`,
                  `circle(${Math.ceil(maxRadius)}px at ${x}px ${y}px)`,
                ],
              },
              {
                duration: 700,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              },
            );
          })
          .catch(() => {});
      } else if (prefersReducedMotion) {
        if (smoothTimerRef.current) {
          clearTimeout(smoothTimerRef.current);
          smoothTimerRef.current = null;
        }
        document.documentElement.classList.remove("theme-smooth");
        commitThemeState(next);
      } else {
        // Silky CSS transition fallback
        if (smoothTimerRef.current) clearTimeout(smoothTimerRef.current);
        document.documentElement.classList.add("theme-smooth");
        commitThemeState(next);
        smoothTimerRef.current = setTimeout(() => {
          document.documentElement.classList.remove("theme-smooth");
          smoothTimerRef.current = null;
        }, 520);
      }
    },
    [commitThemeState],
  );

  const toggleTheme = useCallback(
    (e?: React.MouseEvent<HTMLElement>) => {
      const next: ThemeMode = theme === "dark" ? "light" : "dark";
      playArcReactorSwitch(next === "light", soundEnabled);

      let origin = { x: typeof window !== "undefined" ? window.innerWidth / 2 : 720, y: 36 };
      if (e?.currentTarget) {
        const rect = e.currentTarget.getBoundingClientRect();
        origin = {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2,
        };
      } else if (e) {
        origin = { x: e.clientX, y: e.clientY };
      }
      applyTheme(next, origin);
    },
    [theme, soundEnabled, applyTheme],
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playTactileClick(true, 760);
      return next;
    });
  }, []);

  const toggleInspectMode = useCallback(() => {
    altActivatedRef.current = false;
    setInspectMode((prev) => {
      const next = !prev;
      document.documentElement.setAttribute("data-inspect", String(next));
      if (next) unlockEgg("xray-inspector");
      return next;
    });
  }, [unlockEgg]);

  const setAgentMode = useCallback(
    (val: boolean) => {
      setAgentModeState(val);
      if (val) unlockEgg("agent-spec");
      window.scrollTo({ top: 0, behavior: "instant" });
    },
    [unlockEgg],
  );

  const navigateHomeHash = useCallback((hash: string) => {
    setPendingHash(hash);
    setAgentModeState(false);
  }, []);

  const clearPendingHash = useCallback(() => {
    setPendingHash(null);
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl + K for command menu, Alt/Option press-hold for Inspect redlines
  useEffect(() => {
    const clearAltInspect = () => {
      if (!altActivatedRef.current) return;
      altActivatedRef.current = false;
      document.documentElement.setAttribute("data-inspect", "false");
      setInspectMode(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((o) => !o);
      } else if (e.key === "Alt" && !e.repeat) {
        if (!inspectModeRef.current) {
          altActivatedRef.current = true;
          document.documentElement.setAttribute("data-inspect", "true");
          setInspectMode(true);
          unlockEgg("xray-inspector");
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Alt") {
        clearAltInspect();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", clearAltInspect);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", clearAltInspect);
    };
  }, [unlockEgg]);

  return (
    <SiteContext.Provider
      value={{
        mounted,
        theme,
        toggleTheme,
        setTheme: (next) => {
          playArcReactorSwitch(next === "light", soundEnabled);
          applyTheme(next);
        },
        soundEnabled,
        toggleSound,
        inspectMode,
        toggleInspectMode,
        isCommandOpen,
        setCommandOpen,
        workspaceOpen,
        setWorkspaceOpen,
        agentMode,
        setAgentMode,
        pendingHash,
        navigateHomeHash,
        clearPendingHash,
        discoveredEggs,
        unlockEgg,
      }}
    >
      <FramerMotionConfig reducedMotion="user">
        <MotionConfig reducedMotion="user">
          <TooltipProvider delayDuration={180}>
            {arcPulse && (
              <div
                key={arcPulse.key}
                aria-hidden="true"
                className="arc-shockwave-ring pointer-events-none fixed left-0 top-0 z-[95] rounded-full"
                style={
                  {
                    left: `${arcPulse.x}px`,
                    top: `${arcPulse.y}px`,
                    "--arc-size": `${Math.ceil(arcPulse.maxRadius * 2)}px`,
                    "--arc-color": arcPulse.toLight
                      ? "rgba(56, 189, 248, 0.55)"
                      : "rgba(60, 207, 101, 0.5)",
                  } as React.CSSProperties
                }
              />
            )}
            {children}
          </TooltipProvider>
        </MotionConfig>
      </FramerMotionConfig>
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
