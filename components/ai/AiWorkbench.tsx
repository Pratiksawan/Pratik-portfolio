"use client";

import { useEffect, useRef, useState } from "react";
import {
  Database,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Menu,
  Moon,
  PanelLeft,
  PanelLeftClose,
  SquarePen,
  Sun,
  Trash2,
  Upload,
  X,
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
  if (diffSec < 60) return "now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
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
  const { theme, toggleTheme, soundEnabled, setWorkspaceOpen } = useSite();
  const isDark = theme === "dark";

  const [authLoaded, setAuthLoaded] = useState(false);
  const [authStatus, setAuthStatus] =
    useState<AiAuthStatus>(DEFAULT_AUTH_STATUS);
  const [sessionKeys, setSessionKeys] = useState<SessionProviderKeys>({
    openai: "",
    gemini: "",
  });
  const [threads, setThreads] = useState<AiChatThread[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [keysModalOpen, setKeysModalOpen] = useState(false);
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
  const showFullScreen = authLoaded && isUnlocked && !minimized;

  // Pause Lenis smooth scroll & lock root/body scroll while full-screen ChatGPT overlay is active
  useEffect(() => {
    setWorkspaceOpen(showFullScreen);
    if (!showFullScreen) return () => setWorkspaceOpen(false);

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevOverscroll = document.documentElement.style.overscrollBehavior;

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    document.documentElement.style.overscrollBehavior = "none";

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.documentElement.style.overscrollBehavior = prevOverscroll;
      setWorkspaceOpen(false);
    };
  }, [showFullScreen, setWorkspaceOpen]);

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
    setMinimized(false);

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
    setKeysModalOpen(false);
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
    setKeysModalOpen(false);
    setMinimized(false);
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
    setMobileSidebarOpen(false);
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
              title: "New chat",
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
    setTransferNotice(`Exported ${nonEmpty.length || threads.length} chat(s).`);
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
      setTransferNotice(`Imported ${imported.length} chat(s).`);
    } catch (err) {
      setTransferNotice(
        err instanceof Error ? err.message : "Could not import JSON.",
      );
    }
  };

  const sidebarBg = isDark ? "bg-[#171717]" : "bg-[#f9f9f9]";
  const borderCol = isDark ? "border-white/10" : "border-black/10";
  const rowActiveBg = isDark ? "bg-white/10" : "bg-black/[0.06]";
  const rowHoverBg = isDark ? "hover:bg-white/[0.06]" : "hover:bg-black/[0.04]";
  const savedCount = threads.filter((t) => t.messages.length > 0).length;

  const sidebarContent = (
    <div className={`flex h-full w-[260px] flex-col ${sidebarBg} border-r ${borderCol}`}>
      {/* Sidebar Top Controls */}
      <div className="flex h-14 shrink-0 items-center justify-between px-3">
        <button
          type="button"
          onClick={() => {
            playTactileClick(soundEnabled);
            setDesktopSidebarOpen(false);
            setMobileSidebarOpen(false);
          }}
          aria-label="Close sidebar"
          className={`rounded-lg p-2 text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
        >
          <PanelLeftClose size={17} />
        </button>

        <button
          type="button"
          onClick={handleCreateThread}
          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--text)] ${rowHoverBg}`}
        >
          <SquarePen size={15} />
          <span>New chat</span>
        </button>
      </div>

      {/* Scrollable Threads List */}
      <div
        data-lenis-prevent
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-2 py-1"
      >
        <span className="block px-2.5 pb-1.5 pt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--text-3)]">
          History
        </span>
        <div className="space-y-0.5">
          {threads.map((t) => {
            const isActive = activeThread?.id === t.id;
            return (
              <div
                key={t.id}
                className={`group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 transition-colors ${
                  isActive ? rowActiveBg : rowHoverBg
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setActiveThreadId(t.id);
                    setMobileSidebarOpen(false);
                  }}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-[13px] font-medium text-[var(--text)]">
                    {t.title}
                  </span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] text-[var(--text-3)]">
                    {t.model} · {formatRelativeTime(t.updatedAt)}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteThread(t.id)}
                  aria-label={`Delete chat ${t.title}`}
                  className="shrink-0 rounded p-1 text-[var(--text-3)] opacity-70 transition-opacity hover:text-red-400 group-hover:opacity-100"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sidebar Bottom Controls */}
      <div className={`shrink-0 space-y-2 border-t ${borderCol} p-3`}>
        <div className="flex items-center justify-between px-1 font-mono text-[10px] text-[var(--text-3)]">
          <span
            title="Chats stored locally in this browser"
            className="inline-flex items-center gap-1.5"
          >
            <Database size={11} className="text-[var(--live)]" />
            <span>
              {savedCount} {savedCount === 1 ? "chat" : "chats"}
            </span>
          </span>
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label="Toggle theme from sidebar"
            className={`sm:hidden rounded p-1 text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
          >
            {isDark ? <Sun size={12} /> : <Moon size={12} />}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={handleExportAll}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border ${borderCol} px-2 py-1.5 font-mono text-[11px] text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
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
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg border ${borderCol} px-2 py-1.5 font-mono text-[11px] text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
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
          aria-label="Import saved chats JSON"
        />

        {transferNotice && (
          <p className="px-1 font-mono text-[10px] text-[var(--live)]">
            {transferNotice}
          </p>
        )}

        <button
          type="button"
          onClick={() => {
            playTactileClick(soundEnabled);
            setKeysModalOpen(true);
            setMobileSidebarOpen(false);
          }}
          className={`flex w-full items-center justify-between rounded-lg border ${borderCol} px-2.5 py-2 font-mono text-[11px] text-[var(--text)] ${rowHoverBg}`}
        >
          <span className="inline-flex items-center gap-1.5">
            <KeyRound size={12} className="text-[var(--live)]" />
            <span>API Keys</span>
          </span>
          <span className="text-[10px] text-[var(--text-3)]">
            Gemini / OpenAI
          </span>
        </button>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              playTactileClick(soundEnabled);
              setMinimized(true);
              setMobileSidebarOpen(false);
            }}
            className={`rounded-lg border ${borderCol} px-2 py-1.5 font-mono text-[11px] text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
          >
            Hide UI
          </button>
          <button
            type="button"
            onClick={handleLockSession}
            className={`inline-flex items-center justify-center gap-1 rounded-lg border ${borderCol} px-2 py-1.5 font-mono text-[11px] text-[var(--text)] hover:border-amber-500/60`}
          >
            <Lock size={11} className="text-[var(--text-3)]" />
            <span>Lock</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* In-Page Section (#notes): Discreet Locked Card OR Minimized Resume Bar */}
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
              onPasscodeSuccess={() => {
                setMinimized(false);
                void refreshAuthStatus();
              }}
              onSaveSessionToken={handleSaveSessionToken}
            />
          ) : minimized ? (
            <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] px-5 py-4 shadow-sm">
              <div className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-wider text-[var(--text-3)]">
                  Private Notes
                </span>
                <span className="block truncate text-sm font-semibold text-[var(--text)]">
                  Session unlocked
                </span>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setMinimized(false);
                  }}
                  className="rounded-xl bg-[var(--live)] px-3.5 py-1.5 font-sans text-xs font-semibold text-[var(--bg)]"
                >
                  Open
                </button>
                <button
                  type="button"
                  onClick={handleLockSession}
                  className="rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3 py-1.5 font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)]"
                >
                  Lock
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Full-Viewport ChatGPT UI When Unlocked */}
      {showFullScreen && activeThread && (
        <div
          role="region"
          aria-label="Workspace Chat"
          data-lenis-prevent
          className="fixed inset-0 z-50 flex h-[100dvh] w-full overflow-hidden overscroll-none bg-[var(--bg)] text-[var(--text)]"
        >
          {/* Desktop Collapsible Sidebar */}
          {desktopSidebarOpen && (
            <aside aria-label="Chat history sidebar" className="hidden md:flex shrink-0 h-full">
              {sidebarContent}
            </aside>
          )}

          {/* Mobile Drawer Overlay */}
          {mobileSidebarOpen && (
            <div className="fixed inset-0 z-50 flex md:hidden">
              <div
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 bg-black/55 backdrop-blur-xs"
                aria-hidden="true"
              />
              <aside aria-label="Mobile chat history" className="relative z-10 h-full">
                {sidebarContent}
              </aside>
            </div>
          )}

          {/* Main Chat Column */}
          <ChatSessionPane
            key={activeThread.id}
            thread={activeThread}
            authStatus={authStatus}
            sessionKeys={sessionKeys}
            isDark={isDark}
            soundEnabled={soundEnabled}
            onOpenKeysPanel={() => setKeysModalOpen(true)}
            onUpdateThread={handleUpdateThread}
            onClearMessages={() => handleClearMessages(activeThread.id)}
            headerLeftSlot={
              <>
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setMobileSidebarOpen(true);
                  }}
                  aria-label="Open chat history"
                  className={`md:hidden rounded-lg p-1.5 text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
                >
                  <Menu size={18} />
                </button>

                {!desktopSidebarOpen && (
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      setDesktopSidebarOpen(true);
                    }}
                    aria-label="Open sidebar"
                    className={`hidden md:inline-flex rounded-lg p-1.5 text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
                  >
                    <PanelLeft size={18} />
                  </button>
                )}

                {!desktopSidebarOpen && (
                  <button
                    type="button"
                    onClick={handleCreateThread}
                    aria-label="New chat"
                    title="New chat"
                    className={`hidden md:inline-flex rounded-lg p-1.5 text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
                  >
                    <SquarePen size={17} />
                  </button>
                )}
              </>
            }
            headerRightSlot={
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={(e) => toggleTheme(e)}
                  aria-label="Toggle theme"
                  title="Switch Light / Dark"
                  className={`hidden sm:inline-flex rounded-xl border ${borderCol} p-1.5 text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
                >
                  {isDark ? <Sun size={14} /> : <Moon size={14} />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setMinimized(true);
                  }}
                  title="Quick hide back to portfolio"
                  className={`rounded-xl border ${borderCol} px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-2)] ${rowHoverBg} hover:text-[var(--text)]`}
                >
                  Hide
                </button>

                <button
                  type="button"
                  onClick={handleLockSession}
                  aria-label="Lock session"
                  className={`inline-flex items-center gap-1 rounded-xl border ${borderCol} px-2 sm:px-2.5 py-1.5 font-mono text-[11px] text-[var(--text)] hover:border-amber-500/60`}
                >
                  <Lock size={12} className="text-[var(--live)]" />
                  <span className="hidden sm:inline">Lock</span>
                </button>
              </div>
            }
          />

          {/* API Keys Modal inside ChatGPT Shell */}
          {keysModalOpen && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Provider API Keys"
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
              onClick={() => setKeysModalOpen(false)}
            >
              <form
                onSubmit={handleApplyInlineKeys}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-lg rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] p-5 shadow-2xl"
              >
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-[var(--text)]">
                      Provider API Keys
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-2)]">
                      Optional per-tab overrides for OpenAI (<code className="font-mono">sk-...</code>) and Gemini (<code className="font-mono">AQ.</code> / <code className="font-mono">AIza...</code>).
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowKeyText((v) => !v)}
                      aria-label={showKeyText ? "Hide keys" : "Reveal keys"}
                      className="rounded-lg border border-[var(--line)] bg-[var(--bg-sunk)] p-1.5 text-[var(--text-2)] hover:text-[var(--text)]"
                    >
                      {showKeyText ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => setKeysModalOpen(false)}
                      aria-label="Close API keys dialog"
                      className="rounded-lg border border-[var(--line)] bg-[var(--bg-sunk)] p-1.5 text-[var(--text-2)] hover:text-[var(--text)]"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-3">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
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

                  <div className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-3">
                    <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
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
                </div>

                {keyError && (
                  <p role="alert" className="mt-2 font-mono text-xs text-[var(--accent)]">
                    {keyError}
                  </p>
                )}

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setKeysModalOpen(false)}
                    className="rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3.5 py-2 font-mono text-xs text-[var(--text-2)] hover:text-[var(--text)]"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={!openaiDraft.trim() && !geminiDraft.trim()}
                    className="rounded-xl bg-[var(--live)] px-4 py-2 font-sans text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Save Keys
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      )}
    </>
  );
}
