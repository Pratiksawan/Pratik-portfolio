"use client";

import { useEffect, useRef, useState } from "react";
import {
  Database,
  Download,
  History,
  KeyRound,
  Lock,
  MessageSquarePlus,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import AiLockGate from "@/components/ai/AiLockGate";
import ChatSessionPane from "@/components/ai/ChatSessionPane";
import { useSite } from "@/components/SiteContext";
import type { AiAuthStatus } from "@/lib/ai-auth";
import { DEFAULT_AI_MODEL_ID } from "@/lib/ai-models";
import {
  type AiChatThread,
  createEmptyThread,
  deleteThreadById,
  exportThreadsPayload,
  loadAllThreads,
  parseImportedThreads,
  saveThread,
} from "@/lib/ai-threads";
import { playTactileClick } from "@/lib/sound";

const SESSION_KEY_STORAGE = "ps_ai_session_openai_key";

const DEFAULT_AUTH_STATUS: AiAuthStatus = {
  passcodeRequired: false,
  unlocked: false,
  serverKeyConfigured: false,
  serverKeyLockedWithoutPasscode: false,
};

function formatRelativeTime(timestamp: number): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return "just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(timestamp).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

export default function AiWorkbench() {
  const { soundEnabled } = useSite();

  const [authLoaded, setAuthLoaded] = useState(false);
  const [authStatus, setAuthStatus] =
    useState<AiAuthStatus>(DEFAULT_AUTH_STATUS);
  const [sessionApiKey, setSessionApiKey] = useState("");
  const [threads, setThreads] = useState<AiChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [transferNotice, setTransferNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshAuthStatus = async () => {
    try {
      const res = await fetch("/api/workspace/auth", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AiAuthStatus;
        setAuthStatus(data);
      }
    } catch {
      // Keep default locked state when unreachable
    } finally {
      setAuthLoaded(true);
    }
  };

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(SESSION_KEY_STORAGE) ?? "";
      if (stored.startsWith("sk-")) {
        setSessionApiKey(stored);
      }
    } catch {
      // Ignore restricted sessionStorage
    }
    void refreshAuthStatus();
  }, []);

  useEffect(() => {
    let active = true;
    void loadAllThreads().then((loaded) => {
      if (!active) return;
      if (loaded.length > 0) {
        setThreads(loaded);
        setActiveThreadId(loaded[0].id);
      } else {
        const initial = createEmptyThread(DEFAULT_AI_MODEL_ID, "pair");
        setThreads([initial]);
        setActiveThreadId(initial.id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const isUnlocked =
    authStatus.unlocked || sessionApiKey.trim().startsWith("sk-");

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  const handleSaveSessionKey = (key: string) => {
    try {
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, key);
    } catch {
      // Ignore storage failures
    }
    setSessionApiKey(key);
  };

  const handleLockSession = async () => {
    playTactileClick(soundEnabled);
    try {
      window.sessionStorage.removeItem(SESSION_KEY_STORAGE);
    } catch {
      // Ignore storage failures
    }
    setSessionApiKey("");
    if (authStatus.unlocked) {
      await fetch("/api/workspace/auth", { method: "DELETE" }).catch(() => {});
    }
    await refreshAuthStatus();
  };

  const handleUpdateThread = (updated: AiChatThread) => {
    setThreads((prev) => {
      const exists = prev.some((t) => t.id === updated.id);
      const next = exists
        ? prev.map((t) => (t.id === updated.id ? updated : t))
        : [updated, ...prev];
      return [...next].sort((a, b) => b.updatedAt - a.updatedAt);
    });
    if (updated.messages.length > 0 || updated.pinnedContext.trim().length > 0) {
      void saveThread(updated);
    }
  };

  const handleCreateThread = () => {
    playTactileClick(soundEnabled, 740);
    const created = createEmptyThread(
      activeThread?.model ?? DEFAULT_AI_MODEL_ID,
      activeThread?.preset ?? "pair",
    );
    setThreads((prev) => [created, ...prev]);
    setActiveThreadId(created.id);
    setMobileHistoryOpen(false);
  };

  const handleDeleteThread = (id: string) => {
    playTactileClick(soundEnabled);
    void deleteThreadById(id);
    setThreads((prev) => {
      const remaining = prev.filter((t) => t.id !== id);
      if (remaining.length === 0) {
        const fresh = createEmptyThread(DEFAULT_AI_MODEL_ID, "pair");
        setActiveThreadId(fresh.id);
        return [fresh];
      }
      if (activeThreadId === id) {
        setActiveThreadId(remaining[0].id);
      }
      return remaining;
    });
  };

  const handleClearMessages = (id: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === id
          ? {
              ...t,
              title: "New coding session",
              messages: [],
              updatedAt: Date.now(),
            }
          : t,
      ),
    );
    void deleteThreadById(id);
  };

  const handleExportAll = () => {
    playTactileClick(soundEnabled);
    const nonEmpty = threads.filter(
      (t) => t.messages.length > 0 || t.pinnedContext.trim().length > 0,
    );
    const payload = exportThreadsPayload(nonEmpty.length > 0 ? nonEmpty : threads);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const stamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `workspace-notes-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setTransferNotice(
      `Exported ${nonEmpty.length || threads.length} session(s) as JSON.`,
    );
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const raw = await file.text();
      const imported = parseImportedThreads(raw);
      const mergedMap = new Map<string, AiChatThread>();
      for (const t of threads) mergedMap.set(t.id, t);
      for (const t of imported) {
        const current = mergedMap.get(t.id);
        if (!current || t.updatedAt >= current.updatedAt) {
          mergedMap.set(t.id, t);
          void saveThread(t);
        }
      }
      const sorted = [...mergedMap.values()].sort(
        (a, b) => b.updatedAt - a.updatedAt,
      );
      setThreads(sorted);
      setActiveThreadId(imported[0].id);
      setTransferNotice(`Imported ${imported.length} session(s) into IndexedDB.`);
    } catch (err) {
      setTransferNotice(
        err instanceof Error ? err.message : "Could not import JSON file.",
      );
    }
  };

  return (
    <section
      id="notes"
      className="scroll-mt-24 border-t border-[var(--line)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1040px] px-5 sm:px-8">
        {!authLoaded ? (
          <div className="mx-auto max-w-md rounded-2xl border border-[var(--line)] bg-[var(--bg-elev)] p-6 text-center font-mono text-xs text-[var(--text-3)]">
            Checking access...
          </div>
        ) : !isUnlocked ? (
          <AiLockGate
            authStatus={authStatus}
            hasSessionKey={Boolean(sessionApiKey)}
            soundEnabled={soundEnabled}
            onPasscodeSuccess={() => void refreshAuthStatus()}
            onSaveSessionKey={handleSaveSessionKey}
          />
        ) : (
          <div className="space-y-6">
            {/* Unlocked Header Strip */}
            <div className="flex flex-col gap-3 border-b border-[var(--line)] pb-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-3)]">
                  Private Scratchpad
                </span>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-[-0.02em] text-[var(--text)]">
                  Coding Workbench.
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono text-[11px] text-[var(--text-2)]">
                  <Database size={12} className="text-[var(--live)]" />
                  <span>
                    IndexedDB ·{" "}
                    {threads.filter((t) => t.messages.length > 0).length} saved
                  </span>
                </span>

                <button
                  type="button"
                  onClick={handleLockSession}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-2)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--text)] transition-colors hover:border-amber-400/60"
                >
                  {sessionApiKey ? (
                    <KeyRound size={12} className="text-[var(--live)]" />
                  ) : (
                    <ShieldCheck size={12} className="text-[var(--live)]" />
                  )}
                  <span>
                    {sessionApiKey ? "Token · Lock" : "Unlocked · Lock"}
                  </span>
                  <Lock size={11} className="text-[var(--text-3)]" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
              {/* Mobile History Bar */}
              <div className="flex items-center justify-between gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setMobileHistoryOpen((v) => !v);
                  }}
                  aria-expanded={mobileHistoryOpen}
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--line-2)] bg-[var(--bg-elev)] px-3.5 py-2 font-mono text-xs font-medium text-[var(--text)]"
                >
                  <History size={14} className="text-[var(--live)]" />
                  <span>Sessions ({threads.length})</span>
                </button>
                <button
                  type="button"
                  onClick={handleCreateThread}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--live)] px-3.5 py-2 font-sans text-xs font-semibold text-[var(--bg)]"
                >
                  <MessageSquarePlus size={14} />
                  <span>New Session</span>
                </button>
              </div>

              {/* Sessions Sidebar */}
              <aside
                aria-label="Saved workspace sessions"
                className={`${
                  mobileHistoryOpen ? "flex" : "hidden"
                } w-full shrink-0 flex-col gap-3 rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] p-3.5 lg:sticky lg:top-24 lg:flex lg:w-[260px]`}
              >
                <button
                  type="button"
                  onClick={handleCreateThread}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--live)] px-3.5 py-2 font-sans text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-95"
                >
                  <MessageSquarePlus size={14} />
                  <span>New Coding Session</span>
                </button>

                <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-0.5 lg:max-h-[420px]">
                  {threads.map((t) => {
                    const isActive = activeThread?.id === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`group flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                          isActive
                            ? "border-[var(--live)]/60 bg-[var(--bg-sunk)]"
                            : "border-transparent bg-transparent hover:border-[var(--line)] hover:bg-[var(--bg-sunk)]/60"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            playTactileClick(soundEnabled);
                            setActiveThreadId(t.id);
                            setMobileHistoryOpen(false);
                          }}
                          className="min-w-0 flex-1 text-left"
                        >
                          <span className="block truncate font-sans text-xs font-semibold text-[var(--text)]">
                            {t.title}
                          </span>
                          <span className="mt-1 flex items-center gap-1.5 font-mono text-[10px] text-[var(--text-3)]">
                            <span>{t.model}</span>
                            <span>·</span>
                            <span>{t.messages.length} msgs</span>
                            <span>·</span>
                            <span>{formatRelativeTime(t.updatedAt)}</span>
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteThread(t.id)}
                          aria-label={`Delete session ${t.title}`}
                          className="mt-0.5 rounded-md p-1 text-[var(--text-3)] opacity-75 transition-colors hover:bg-[var(--ink-10)] hover:text-red-400 group-hover:opacity-100"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="border-t border-[var(--line)] pt-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleExportAll}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-2)] transition-colors hover:text-[var(--text)]"
                    >
                      <Download size={12} />
                      <span>Export</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playTactileClick(soundEnabled);
                        fileInputRef.current?.click();
                      }}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-2)] transition-colors hover:text-[var(--text)]"
                    >
                      <Upload size={12} />
                      <span>Import</span>
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => void handleImportFile(e)}
                    className="sr-only"
                    aria-label="Import saved sessions JSON"
                  />
                  {transferNotice && (
                    <p className="mt-2 font-mono text-[10px] leading-snug text-[var(--live)]">
                      {transferNotice}
                    </p>
                  )}
                </div>
              </aside>

              {/* Active Chat Pane */}
              {activeThread && (
                <ChatSessionPane
                  key={activeThread.id}
                  thread={activeThread}
                  sessionApiKey={sessionApiKey}
                  soundEnabled={soundEnabled}
                  onUpdateThread={handleUpdateThread}
                  onClearMessages={() => handleClearMessages(activeThread.id)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
