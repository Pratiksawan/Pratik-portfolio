"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Command } from "cmdk";
import { AnimatePresence, motion } from "framer-motion";
import confetti from "canvas-confetti";
import {
  Bot,
  Check,
  Compass,
  Copy,
  Download,
  FileText,
  FlaskConical,
  Moon,
  Ruler,
  Search,
  Sparkles,
  Sun,
  Terminal,
  User,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useSite } from "@/components/SiteContext";
import type { ShowcaseProjectId } from "@/components/ProjectDrawerModal";
import { ENTERPRISE_SYSTEMS } from "@/data/projects";
import { RESUME_DATA } from "@/data/resume";
import { playTactileClick } from "@/lib/sound";

interface CommandPaletteProps {
  onSelectProject?: (id: Exclude<ShowcaseProjectId, null>) => void;
}

export default function CommandPalette({ onSelectProject }: CommandPaletteProps) {
  const router = useRouter();
  const {
    theme,
    toggleTheme,
    soundEnabled,
    toggleSound,
    inspectMode,
    toggleInspectMode,
    isCommandOpen,
    setCommandOpen,
    agentMode,
    setAgentMode,
    navigateHomeHash,
  } = useSite();
  const [copiedEmail, setCopiedEmail] = useState(false);

  const onClose = () => setCommandOpen(false);

  useEffect(() => {
    if (!isCommandOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setCommandOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isCommandOpen, setCommandOpen]);

  const jumpTo = (hash: string) => {
    playTactileClick(soundEnabled);
    onClose();
    if (window.location.pathname !== "/") {
      if (agentMode) setAgentMode(false);
      router.push(`/${hash}`);
      return;
    }
    if (agentMode) {
      navigateHomeHash(hash);
      return;
    }
    setTimeout(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleCopyEmail = async () => {
    playTactileClick(soundEnabled, 780);
    try {
      await navigator.clipboard.writeText(RESUME_DATA.email);
      setCopiedEmail(true);
      try {
        void confetti({
          particleCount: 20,
          spread: 45,
          origin: { y: 0.45 },
          colors: ["#3ccf65", "#efebe4", "#60a5fa"],
          disableForReducedMotion: true,
        });
      } catch {
        // ignore confetti error
      }
      setTimeout(() => {
        setCopiedEmail(false);
        onClose();
      }, 900);
    } catch {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isCommandOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command menu"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 px-4 pt-[12vh] backdrop-blur-sm print:hidden"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] shadow-2xl"
          >
            <Command label="Portfolio command menu" className="flex flex-col">
              <div className="flex items-center gap-2.5 border-b border-[var(--line)] px-4 py-3">
                <Search size={15} className="shrink-0 text-[var(--text-3)]" />
                <Command.Input
                  autoFocus
                  placeholder="Jump to work, résumé, MotoDock, theme, or copy email…"
                  className="w-full bg-transparent text-base sm:text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close command palette"
                  className="rounded-md border border-[var(--line)] bg-[var(--bg-sunk)] p-1 text-[var(--text-3)] transition-colors hover:text-[var(--text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--live)]"
                >
                  <X size={13} />
                </button>
              </div>

              <Command.List className="max-h-[360px] overflow-y-auto overscroll-contain p-2 text-xs">
                <Command.Empty className="py-8 text-center font-mono text-xs text-[var(--text-3)]">
                  No matching command or section found.
                </Command.Empty>

                <Command.Group
                  heading="Quick Actions"
                  className="mb-2 px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-3)] [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
                >
                  <Command.Item
                    value="Open AI Coding Workbench OpenAI Studio"
                    onSelect={() => {
                      playTactileClick(soundEnabled);
                      onClose();
                      router.push("/ai");
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Sparkles size={14} className="text-[var(--live)]" />
                      <span>Open AI Coding Workbench (/ai)</span>
                    </span>
                    <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-3)]">
                      /ai
                    </kbd>
                  </Command.Item>

                  <Command.Item
                    value="Open Dedicated Resume Page PDF Preview"
                    onSelect={() => {
                      playTactileClick(soundEnabled);
                      onClose();
                      router.push("/resume");
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <FileText size={14} className="text-[var(--live)]" />
                      <span>Open Résumé Page (/resume)</span>
                    </span>
                    <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-3)]">
                      /resume
                    </kbd>
                  </Command.Item>

                  <Command.Item
                    value="Download Resume PDF"
                    onSelect={() => {
                      playTactileClick(soundEnabled);
                      const a = document.createElement("a");
                      a.href = RESUME_DATA.resumePdf;
                      a.download = "Pratik_Sawant_Resume.pdf";
                      a.click();
                      onClose();
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Download size={14} className="text-[var(--text-2)]" />
                      <span>Download Résumé PDF</span>
                    </span>
                  </Command.Item>

                  <Command.Item
                    value="Copy Email pratiksawant542@gmail.com"
                    onSelect={handleCopyEmail}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      {copiedEmail ? (
                        <Check size={14} className="text-[var(--live)]" />
                      ) : (
                        <Copy size={14} className="text-[var(--text-2)]" />
                      )}
                      <span>
                        {copiedEmail
                          ? "Copied email!"
                          : `Copy my email (${RESUME_DATA.email})`}
                      </span>
                    </span>
                  </Command.Item>

                  <Command.Item
                    value="Switch dark light warm cream theme"
                    onSelect={() => {
                      toggleTheme();
                      onClose();
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      {theme === "dark" ? (
                        <Sun size={14} className="text-[#e5a041]" />
                      ) : (
                        <Moon size={14} className="text-[var(--text-2)]" />
                      )}
                      <span>
                        Switch to {theme === "dark" ? "Warm Cream Light" : "Dark Charcoal"} theme
                      </span>
                    </span>
                  </Command.Item>

                  <Command.Item
                    value="Inspect mode redlines hold Option Alt"
                    onSelect={() => {
                      toggleInspectMode();
                      onClose();
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Ruler size={14} className="text-[var(--accent)]" />
                      <span>
                        Inspect mode — redlines on hover ({inspectMode ? "ON" : "OFF"})
                      </span>
                    </span>
                    <kbd className="rounded border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-3)]">
                      Hold ⌥
                    </kbd>
                  </Command.Item>

                  <Command.Item
                    value="Mute or unmute Web Audio click sounds"
                    onSelect={() => toggleSound()}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      {soundEnabled ? (
                        <Volume2 size={14} className="text-[var(--live)]" />
                      ) : (
                        <VolumeX size={14} className="text-[var(--text-3)]" />
                      )}
                      <span>
                        UI Click Sounds ({soundEnabled ? "ON" : "Muted"})
                      </span>
                    </span>
                  </Command.Item>

                  <Command.Item
                    value="Toggle Human and Agent Markdown View"
                    onSelect={() => {
                      playTactileClick(soundEnabled);
                      if (window.location.pathname !== "/") router.push("/");
                      setAgentMode(!agentMode);
                      onClose();
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      {agentMode ? (
                        <User size={14} className="text-[var(--live)]" />
                      ) : (
                        <Bot size={14} className="text-[var(--accent-blue)]" />
                      )}
                      <span>
                        {agentMode ? "Switch to Visual Portfolio" : "Switch to Agent Spec (.md)"}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-3)]">.MD</span>
                  </Command.Item>
                </Command.Group>

                <Command.Group
                  heading="Selected Work & Sandbox"
                  className="px-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-3)] [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5"
                >
                  <Command.Item
                    value="MotoDock AI Workshop SaaS Demo"
                    onSelect={() => {
                      if (onSelectProject) {
                        onClose();
                        onSelectProject("motodock");
                      } else {
                        jumpTo("#work");
                      }
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Compass size={14} className="text-[var(--live)]" />
                      <span>MotoDock — AI Workshop OS (Live Sandbox)</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-3)]">Demo</span>
                  </Command.Item>

                  <Command.Item
                    value="ApnaSplit Kotlin Android Web Demo"
                    onSelect={() => {
                      if (onSelectProject) {
                        onClose();
                        onSelectProject("apnasplit");
                      } else {
                        jumpTo("#work");
                      }
                    }}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Compass size={14} className="text-[var(--accent-blue)]" />
                      <span>ApnaSplit — Kotlin + Web Sync (Live Sandbox)</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-3)]">Demo</span>
                  </Command.Item>

                  <Command.Item
                    value="How I Work Interactive Proof Craft Zod Guardrail Redis Cache Atomic Mutex"
                    onSelect={() => jumpTo("#craft")}
                    className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <FlaskConical size={14} className="text-[var(--live)]" />
                      <span>How I Work (Zod Guardrail · Redis Cache · Atomic Mutex)</span>
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-3)]">#craft</span>
                  </Command.Item>

                  {ENTERPRISE_SYSTEMS.map((sys) => {
                    const targetId: Exclude<ShowcaseProjectId, null> =
                      sys.id === "avanse"
                        ? "avanse"
                        : sys.id === "hafele" || sys.id === "lg"
                          ? "hafele-lg"
                          : sys.id === "whatsapp-chatbot"
                            ? "whatsapp-chatbot"
                            : "ecommerce";

                    return (
                      <Command.Item
                        key={sys.id}
                        value={`${sys.label} ${sys.company} ${sys.headline}`}
                        onSelect={() => {
                          if (onSelectProject) {
                            onClose();
                            onSelectProject(targetId);
                          } else {
                            jumpTo("#work");
                          }
                        }}
                        className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 font-sans text-xs font-medium text-[var(--text)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)] aria-selected:bg-[var(--ink-10)]"
                      >
                        <span className="flex items-center gap-2.5">
                          <Terminal size={13} className="text-[var(--text-3)]" />
                          <span>{sys.label}</span>
                        </span>
                        <span className="font-mono text-[10px] text-[var(--text-3)]">
                          {sys.outcomeMetric}
                        </span>
                      </Command.Item>
                    );
                  })}
                </Command.Group>
              </Command.List>

              <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--bg-sunk)] px-4 py-2 font-mono text-[10px] text-[var(--text-3)]">
                <span>↑↓ Navigate · ↵ Select · Esc Close</span>
                <span>dev pratik.</span>
              </div>
            </Command>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
