"use client";

import { useEffect, useRef, useState } from "react";
import {
  Database,
  Download,
  Eye,
  EyeOff,
  History,
  KeyRound,
  Lock,
  MessageSquarePlus,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import AiLockGate from "@/components/ai/AiLockGate";
import ChatSessionPane, {
  type SessionProviderKeys,
} from "@/components/ai/ChatSessionPane";
import { useSite } from "@/components/SiteContext";
import type { AiAuthStatus } from "@/lib/ai-auth";
import {
  type AiProviderId,
  DEFAULT_GEMINI_MODEL_ID,
  DEFAULT_OPENAI_MODEL_ID,
  isValidGeminiKey,
  isValidOpenAiKey,
} from "@/lib/ai-models";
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

const OPENAI_STORAGE_KEY = "ps_ai_session_openai_key";
const GEMINI_STORAGE_KEY = "ps_ai_session_gemini_key";

const DEFAULT_AUTH_STATUS: AiAuthStatus = {
  passcodeRequired: false,
  unlocked: false,
  openaiServerConfigured: false,
  geminiServerConfigured: false,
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

function resolvePreferredModel(
  auth: AiAuthStatus,
  keys: SessionProviderKeys,
): string {
  const hasGemini = auth.geminiServerConfigured || Boolean(keys.gemini);
  const hasOpenAi = auth.openaiServerConfigured || Boolean(keys.openai);
  if (hasGemini && !hasOpenAi) return DEFAULT_GEMINI_MODEL_ID;
  return DEFAULT_OPENAI_MODEL_ID;
}

export default function AiWorkbench() {
  const { soundEnabled } = useSite();

  const [authLoaded, setAuthLoaded] = useState(false);
  const [authStatus, setAuthStatus] =
    useState<AiAuthStatus>(DEFAULT_AUTH_STATUS);
  const [sessionKeys, setSessionKeys] = useState<SessionProviderKeys>({
    openai: "",
    gemini: "",
  });
  const [threads, setThreads] = useState<AiChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [keysPanelOpen, setKeysPanelOpen] = useState(false);
  const [openaiDraft, setOpenaiDraft] = useState("");
  const [geminiDraft, setGeminiDraft] = useState("");
  const [showKeyText, setShowKeyText] = useState(false);
  const [keyError, setKeyError] = useState<string | null>(null);
  const [transferNotice, setTransferNotice] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshAuthStatus = async () => {
    try {
      const res = await fetch("/api/workspace/auth", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as AiAuthStatus;
        setAuthStatus(data);
        return data;
      }
    } catch {
      // Keep default locked state when unreachable
    } finally {
      setAuthLoaded(true);
    }
    return DEFAULT_AUTH_STATUS;
  };

  useEffect(() => {
    let initialKeys: SessionProviderKeys = { openai: "", gemini: "" };
    try {
      const oai = window.sessionStorage.getItem(OPENAI_STORAGE_KEY) ?? "";
      const gem = window.sessionStorage.getItem(GEMINI_STORAGE_KEY) ?? "";
      initialKeys = {
        openai: isValidOpenAiKey(oai) ? oai : "",
        gemini: isValidGeminiKey(gem) ? gem : "",
      };
      setSessionKeys(initialKeys);
    } catch {
      // Ignore restricted sessionStorage
    }

    let active = true;
    void Promise.all([refreshAuthStatus(), loadAllThreads()]).then(
      ([statusData, loadedThreads]) => {
        if (!active) return;
        if (loadedThreads.length > 0) {
          setThreads(loadedThreads);
          setActiveThreadId(loadedThreads[0].id);
        } else {
          const initial = createEmptyThread(
            resolvePreferredModel(statusData, initialKeys),
            "pair",
          );
          setThreads([initial]);
          setActiveThreadId(initial.id);
        }
      },
    );
    return () => {
      active = false;
    };
  }, []);

  const hasAnySessionKey = Boolean(sessionKeys.openai || sessionKeys.gemini);
  const isUnlocked = authStatus.unlocked || hasAnySessionKey;

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null;

  const handleSaveSessionToken = (provider: AiProviderId, token: string) => {
    const storageKey =
      provider === "gemini" ? GEMINI_STORAGE_KEY : OPENAI_STORAGE_KEY;
    try {
      window.sessionStorage.setItem(storageKey, token);
    } catch {
      // Ignore storage failures
    }
    const nextKeys: SessionProviderKeys = {
      ...sessionKeys,
      [provider]: token,
    };
    setSessionKeys(nextKeys);

    // If current thread is blank with zero messages, auto-switch default model to match newly added key
    if (
      activeThread &&
      activeThread.messages.length === 0 &&
      provider === "gemini" &&
      !nextKeys.openai &&
      !authStatus.openaiServerConfigured
    ) {
      const updated = { ...activeThread, model: DEFAULT_GEMINI_MODEL_ID };
      setThreads((prev) =>
        prev.map((t) => (t.id === updated.id ? updated : t)),
      );
    }
  };

  const handleClearProviderToken = (provider: AiProviderId) => {
    playTactileClick(soundEnabled);
    const storageKey =
      provider === "gemini" ? GEMINI_STORAGE_KEY : OPENAI_STORAGE_KEY;
    try {
      window.sessionStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }
    setSessionKeys((prev) => ({ ...prev, [provider]: "" }));
  };

  const handleApplyInlineKeys = (e: React.FormEvent) => {
    e.preventDefault();
    setKeyError(null);
    const nextOai = openaiDraft.trim();
    const nextGem = geminiDraft.trim();

    if (nextOai && !isValidOpenAiKey(nextOai)) {
      setKeyError("OpenAI key must start with 'sk-'.");
      return;
    }
    if (nextGem && !isValidGeminiKey(nextGem)) {
      setKeyError("Gemini API key must start with 'AIza' or 'AQ.'.");
      return;
    }
    if (nextOai) handleSaveSessionToken("openai", nextOai);
    if (nextGem) handleSaveSessionToken("gemini", nextGem);
    playTactileClick(soundEnabled, 780);
    setOpenaiDraft("");
    setGeminiDraft("");
  };

  const handleLockSession = async () => {
    playTactileClick(soundEnabled);
    try {
      window.sessionStorage.removeItem(OPENAI_STORAGE_KEY);
      window.sessionStorage.removeItem(GEMINI_STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
    setSessionKeys({ openai: "", gemini: "" });
    setKeysPanelOpen(false);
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
      activeThread?.model ?? resolvePreferredModel(authStatus, sessionKeys),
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
        const fresh = createEmptyThread(
          resolvePreferredModel(authStatus, sessionKeys),
          "pair",
        );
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
            hasAnySessionKey={hasAnySessionKey}
            soundEnabled={soundEnabled}
            onPasscodeSuccess={() => void refreshAuthStatus()}
            onSaveSessionToken={handleSaveSessionToken}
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
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setKeysPanelOpen((v) => !v);
                  }}
                  aria-expanded={keysPanelOpen}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                    keysPanelOpen
                      ? "border-[var(--live)]/60 bg-[var(--live)]/10 text-[var(--text)]"
                      : "border-[var(--line-2)] bg-[var(--bg-elev)] text-[var(--text)] hover:border-[var(--live)]/50"
                  }`}
                >
                  <KeyRound size={12} className="text-[var(--live)]" />
                  <span>API Keys</span>
                </button>

                <button
                  type="button"
                  onClick={handleLockSession}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-2)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--text)] transition-colors hover:border-amber-400/60"
                >
                  <ShieldCheck size={12} className="text-[var(--live)]" />
                  <span>Lock</span>
                  <Lock size={11} className="text-[var(--text-3)]" />
                </button>
              </div>
            </div>

            {/* Collapsible Multi-Provider Session Keys Panel (OpenAI + Gemini) */}
            {keysPanelOpen && (
              <form
                onSubmit={handleApplyInlineKeys}
                className="rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] p-4 shadow-sm sm:p-5"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-bold text-[var(--text)]">
                      Provider API Keys (Browser Session Overrides)
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-2)]">
                      Add OpenAI (<code className="font-mono">sk-...</code>) and/or Google Gemini (<code className="font-mono">AIza...</code> / <code className="font-mono">AQ.</code>) for this browser tab, or configure <code className="font-mono">OPENAI_API_KEY</code> / <code className="font-mono">GEMINI_API_KEY</code> in Vercel.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowKeyText((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--bg-sunk)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-2)] hover:text-[var(--text)]"
                  >
                    {showKeyText ? <EyeOff size={12} /> : <Eye size={12} />}
                    <span>{showKeyText ? "Hide" : "Reveal"}</span>
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {/* OpenAI slot */}
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[11px]">
                      <label htmlFor="session-openai-key" className="font-semibold text-[var(--text)]">
                        OpenAI API Key
                      </label>
                      <span className="text-[10px] text-[var(--live)]">
                        {sessionKeys.openai
                          ? "Session Active"
                          : authStatus.openaiServerConfigured
                            ? "Server Configured"
                            : "Not set"}
                      </span>
                    </div>
                    <input
                      id="session-openai-key"
                      type={showKeyText ? "text" : "password"}
                      value={openaiDraft}
                      onChange={(e) => setOpenaiDraft(e.target.value)}
                      placeholder={
                        sessionKeys.openai
                          ? "Replace active sk-... key"
                          : "sk-proj-..."
                      }
                      autoComplete="off"
                      spellCheck={false}
                      className="w-full rounded-lg border border-[var(--line-2)] bg-[var(--bg-elev)] px-3 py-2 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none"
                    />
                    {sessionKeys.openai && (
                      <button
                        type="button"
                        onClick={() => handleClearProviderToken("openai")}
                        className="mt-1.5 font-mono text-[10px] text-[var(--text-3)] underline hover:text-red-400"
                      >
                        Clear OpenAI session key
                      </button>
                    )}
                  </div>

                  {/* Gemini slot */}
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-3">
                    <div className="mb-1.5 flex items-center justify-between gap-2 font-mono text-[11px]">
                      <label htmlFor="session-gemini-key" className="font-semibold text-[var(--text)]">
                        Google Gemini API Key
                      </label>
                      <span className="text-[10px] text-[var(--live)]">
                        {sessionKeys.gemini
                          ? "Session Active"
                          : authStatus.geminiServerConfigured
                            ? "Server Configured"
                            : "Not set"}
                      </span>
                    </div>
                    <input
                      id="session-gemini-key"
                      type={showKeyText ? "text" : "password"}
                      value={geminiDraft}
                      onChange={(e) => setGeminiDraft(e.target.value)}
                      placeholder={
                        sessionKeys.gemini
                          ? "Replace active Gemini key"
                          : "AQ.... or AIza..."
                      }
                      autoComplete="off"
                      spellCheck={false}
                      className="w-full rounded-lg border border-[var(--line-2)] bg-[var(--bg-elev)] px-3 py-2 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none"
                    />
                    {sessionKeys.gemini && (
                      <button
                        type="button"
                        onClick={() => handleClearProviderToken("gemini")}
                        className="mt-1.5 font-mono text-[10px] text-[var(--text-3)] underline hover:text-red-400"
                      >
                        Clear Gemini session key
                      </button>
                    )}
                  </div>
                </div>

                {keyError && (
                  <p role="alert" className="mt-2 font-mono text-xs text-[var(--accent)]">
                    {keyError}
                  </p>
                )}

                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setKeysPanelOpen(false)}
                    className="rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3 py-1.5 font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={!openaiDraft.trim() && !geminiDraft.trim()}
                    className="rounded-xl bg-[var(--live)] px-3.5 py-1.5 font-sans text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Save Session Keys
                  </button>
                </div>
              </form>
            )}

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
                  authStatus={authStatus}
                  sessionKeys={sessionKeys}
                  soundEnabled={soundEnabled}
                  onOpenKeysPanel={() => setKeysPanelOpen(true)}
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
