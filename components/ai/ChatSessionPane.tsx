"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  Check,
  Code2,
  Copy,
  KeyRound,
  Paperclip,
  Pin,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import MessageRenderer from "@/components/ai/MessageRenderer";
import type { AiAuthStatus } from "@/lib/ai-auth";
import {
  AI_MODELS,
  CODING_PRESETS,
  resolveModelMeta,
} from "@/lib/ai-models";
import {
  type AiChatThread,
  deriveThreadTitle,
  extractMessageText,
  extractReasoningText,
} from "@/lib/ai-threads";
import { playTactileClick } from "@/lib/sound";

export interface SessionProviderKeys {
  openai: string;
  gemini: string;
}

interface ChatSessionPaneProps {
  thread: AiChatThread;
  authStatus: AiAuthStatus;
  sessionKeys: SessionProviderKeys;
  isDark: boolean;
  soundEnabled: boolean;
  onOpenKeysPanel: () => void;
  onUpdateThread: (next: AiChatThread) => void;
  onClearMessages: () => void;
  headerLeftSlot?: React.ReactNode;
  headerRightSlot?: React.ReactNode;
}

const STARTER_CHIPS = [
  {
    title: "Debug an error",
    desc: "Root-cause trace + minimal fix",
    prompt:
      "Find the root cause of this error and give the cleanest patch:\n\n```ts\n// paste function or error stack\n```",
  },
  {
    title: "Refactor code",
    desc: "Clean types, zero duplication",
    prompt:
      "Refactor this cleanly while keeping behavior identical:\n\n```ts\n// paste code here\n```",
  },
  {
    title: "Review API / SQL",
    desc: "Concurrency, locks & queries",
    prompt:
      "Review this endpoint or SQL query for race conditions, N+1 queries, and edge cases:\n\n```sql\n-- paste SQL or API handler\n```",
  },
  {
    title: "Write unit tests",
    desc: "Happy paths & boundary cases",
    prompt:
      "Write concise unit tests covering happy paths and edge cases for:\n\n```ts\n// paste function or module\n```",
  },
] as const;

const OPENAI_MODELS = AI_MODELS.filter((m) => m.provider === "openai");
const GEMINI_MODELS = AI_MODELS.filter((m) => m.provider === "gemini");

function buildSessionHeaders(
  keys: SessionProviderKeys,
): Record<string, string> | undefined {
  const headers: Record<string, string> = {};
  if (keys.openai.trim()) headers["x-openai-api-key"] = keys.openai.trim();
  if (keys.gemini.trim()) headers["x-gemini-api-key"] = keys.gemini.trim();
  return Object.keys(headers).length > 0 ? headers : undefined;
}

export default function ChatSessionPane({
  thread,
  authStatus,
  sessionKeys,
  isDark,
  soundEnabled,
  onOpenKeysPanel,
  onUpdateThread,
  onClearMessages,
  headerLeftSlot,
  headerRightSlot,
}: ChatSessionPaneProps) {
  const [input, setInput] = useState("");
  const [model, setModel] = useState(thread.model);
  const [preset, setPreset] = useState(thread.preset);
  const [pinnedContext, setPinnedContext] = useState(thread.pinnedContext);
  const [fastMode, setFastMode] = useState(true);
  const [contextOpen, setContextOpen] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachNotice, setAttachNotice] = useState<string | null>(null);

  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const attachInputRef = useRef<HTMLInputElement>(null);
  const stickToBottomRef = useRef(true);

  const metaRef = useRef({
    model,
    preset,
    pinnedContext,
    createdAt: thread.createdAt,
  });
  metaRef.current = {
    model,
    preset,
    pinnedContext,
    createdAt: thread.createdAt,
  };

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/workspace/chat",
      }),
    [],
  );

  const persistSnapshot = (nextMessages: UIMessage[]) => {
    const title =
      nextMessages.length > 0
        ? deriveThreadTitle(nextMessages)
        : "New chat";
    onUpdateThread({
      id: thread.id,
      title,
      model: metaRef.current.model,
      preset: metaRef.current.preset,
      pinnedContext: metaRef.current.pinnedContext,
      messages: nextMessages,
      createdAt: metaRef.current.createdAt,
      updatedAt: Date.now(),
    });
  };

  const {
    messages,
    setMessages,
    sendMessage,
    regenerate,
    stop,
    status,
    error,
    clearError,
  } = useChat({
    id: thread.id,
    messages: thread.messages,
    transport,
    onFinish: ({ messages: finishedMessages }) => {
      persistSnapshot(finishedMessages);
    },
  });

  const isBusy = status === "submitted" || status === "streaming";

  const lastSavedCountRef = useRef(thread.messages.length);
  useEffect(() => {
    if (isBusy) return;
    if (messages.length !== lastSavedCountRef.current) {
      lastSavedCountRef.current = messages.length;
      if (messages.length > 0) {
        persistSnapshot(messages);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, isBusy]);

  // Smart auto-scroll: follow stream only while user hasn't scrolled up to read earlier code
  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el || !stickToBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, status]);

  const handleScrollViewport = () => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickToBottomRef.current = distanceFromBottom < 140;
  };

  const resizeTextarea = (ta: HTMLTextAreaElement | null) => {
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 200)}px`;
  };

  const handleMetaChange = (
    nextModel: string,
    nextPreset: string,
    nextContext: string,
  ) => {
    setModel(nextModel);
    setPreset(nextPreset);
    setPinnedContext(nextContext);
    onUpdateThread({
      id: thread.id,
      title: messages.length > 0 ? deriveThreadTitle(messages) : "New chat",
      model: nextModel,
      preset: nextPreset,
      pinnedContext: nextContext,
      messages,
      createdAt: thread.createdAt,
      updatedAt: Date.now(),
    });
  };

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || isBusy) return;
    playTactileClick(soundEnabled, 720);
    if (error) clearError();
    stickToBottomRef.current = true;

    void sendMessage(
      { text: trimmed },
      {
        headers: buildSessionHeaders(sessionKeys),
        body: {
          model,
          pinnedContext,
          preset,
          fastMode,
        },
      },
    );
    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleRegenerate = () => {
    if (isBusy || messages.length === 0) return;
    playTactileClick(soundEnabled);
    if (error) clearError();
    stickToBottomRef.current = true;
    void regenerate({
      headers: buildSessionHeaders(sessionKeys),
      body: {
        model,
        pinnedContext,
        preset,
        fastMode,
      },
    });
  };

  const handleInsertFence = () => {
    playTactileClick(soundEnabled);
    const prefix = input.trim().length > 0 ? `${input.trimEnd()}\n\n` : "";
    const nextVal = `${prefix}\`\`\`ts\n\n\`\`\`\n`;
    setInput(nextVal);
    requestAnimationFrame(() => {
      const ta = textareaRef.current;
      if (!ta) return;
      ta.focus();
      resizeTextarea(ta);
      const pos = prefix.length + 6;
      ta.setSelectionRange(pos, pos);
    });
  };

  const handleAttachCodeFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 100_000) {
      setAttachNotice("File over 100KB — paste just the relevant snippet.");
      return;
    }
    try {
      const content = await file.text();
      const ext = file.name.split(".").pop()?.toLowerCase() || "txt";
      const snippet = `File: \`${file.name}\`\n\`\`\`${ext}\n${content}\n\`\`\``;
      setInput((prev) =>
        prev.trim().length > 0 ? `${prev.trimEnd()}\n\n${snippet}` : snippet,
      );
      setAttachNotice(`Attached ${file.name}`);
      requestAnimationFrame(() => resizeTextarea(textareaRef.current));
    } catch {
      setAttachNotice("Unable to read attached file.");
    }
  };

  const handleCopyMessage = async (msgId: string, text: string) => {
    playTactileClick(soundEnabled, 840);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId((cur) => (cur === msgId ? null : cur)), 1500);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleClearCurrent = () => {
    playTactileClick(soundEnabled);
    stop();
    clearError();
    lastSavedCountRef.current = 0;
    setMessages([]);
    onClearMessages();
  };

  const selectedModelMeta = resolveModelMeta(model);
  const hasSelectedProviderKey =
    selectedModelMeta.provider === "gemini"
      ? authStatus.geminiServerConfigured || Boolean(sessionKeys.gemini)
      : authStatus.openaiServerConfigured || Boolean(sessionKeys.openai);

  const canvasBg = isDark ? "bg-[#212121]" : "bg-[#ffffff]";
  const bubbleBg = isDark ? "bg-[#2f2f2f]" : "bg-[#f4f4f4]";
  const composerBg = isDark ? "bg-[#2f2f2f]" : "bg-[#f4f4f4]";
  const borderCol = isDark ? "border-white/10" : "border-black/10";
  const subtlePillBg = isDark ? "bg-white/[0.06]" : "bg-black/[0.04]";

  return (
    <div
      data-lenis-prevent
      className={`flex min-h-0 min-w-0 flex-1 flex-col h-full overflow-hidden ${canvasBg}`}
    >
      {/* ChatGPT-Style Minimal Top Header */}
      <header
        className={`flex h-14 shrink-0 items-center justify-between gap-2 border-b ${borderCol} px-3 sm:px-5`}
      >
        <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
          {headerLeftSlot}

          <label htmlFor="ai-model-select" className="sr-only">
            Model
          </label>
          <select
            id="ai-model-select"
            value={model}
            onChange={(e) => {
              playTactileClick(soundEnabled);
              handleMetaChange(e.target.value, preset, pinnedContext);
            }}
            className={`min-w-0 max-w-[148px] sm:max-w-[230px] flex-1 sm:flex-initial truncate rounded-xl border ${borderCol} ${subtlePillBg} px-2 sm:px-2.5 py-1.5 font-sans text-xs sm:text-sm font-semibold text-[var(--text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--live)]`}
          >
            <optgroup label="Google Gemini">
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id} className="bg-[var(--bg-elev)] text-[var(--text)]">
                  {m.label}
                </option>
              ))}
            </optgroup>
            <optgroup label="OpenAI">
              {OPENAI_MODELS.map((m) => (
                <option key={m.id} value={m.id} className="bg-[var(--bg-elev)] text-[var(--text)]">
                  {m.label}
                </option>
              ))}
            </optgroup>
          </select>

          {/* Fast vs Think Toggle Pill */}
          <button
            type="button"
            onClick={() => {
              playTactileClick(soundEnabled);
              setFastMode((v) => !v);
            }}
            title={
              fastMode
                ? "Fast Mode: Instant first-token streaming"
                : "Think Mode: Deep step-by-step reasoning before answering"
            }
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium transition-colors ${
              fastMode
                ? "border-[var(--live)]/45 bg-[var(--live)]/12 text-[var(--text)]"
                : "border-purple-400/50 bg-purple-500/15 text-[var(--text)]"
            }`}
          >
            {fastMode ? (
              <Zap size={11} className="text-[var(--live)]" />
            ) : (
              <Sparkles size={11} className="text-purple-400" />
            )}
            <span className="hidden sm:inline">
              {fastMode ? "Fast" : "Think"}
            </span>
          </button>

          {!hasSelectedProviderKey && (
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                onOpenKeysPanel();
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-500/50 bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--text)] transition-colors hover:bg-amber-500/25"
            >
              <KeyRound size={11} className="text-amber-500" />
              <span className="hidden md:inline">
                Add {selectedModelMeta.provider === "gemini" ? "Gemini" : "OpenAI"} key
              </span>
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {/* Mode Preset Compact Dropdown */}
          <label htmlFor="ai-preset-select" className="sr-only">
            Coding Preset
          </label>
          <select
            id="ai-preset-select"
            value={preset}
            onChange={(e) => {
              playTactileClick(soundEnabled);
              handleMetaChange(model, e.target.value, pinnedContext);
            }}
            className={`hidden md:block rounded-xl border ${borderCol} ${subtlePillBg} px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-2)] focus:outline-none`}
          >
            {CODING_PRESETS.map((p) => (
              <option key={p.id} value={p.id} className="bg-[var(--bg-elev)] text-[var(--text)]">
                Mode: {p.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              playTactileClick(soundEnabled);
              setContextOpen((v) => !v);
            }}
            aria-expanded={contextOpen}
            title="Pin persistent project context across every turn"
            className={`hidden sm:inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] transition-colors ${
              contextOpen || pinnedContext.trim().length > 0
                ? "border-[var(--live)]/50 bg-[var(--live)]/12 text-[var(--text)]"
                : `${borderCol} ${subtlePillBg} text-[var(--text-2)] hover:text-[var(--text)]`
            }`}
          >
            <Pin size={12} className={pinnedContext.trim() ? "text-[var(--live)]" : ""} />
            <span>
              Context{pinnedContext.trim() ? ` (${pinnedContext.trim().length})` : ""}
            </span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={handleClearCurrent}
              title="Clear this conversation"
              aria-label="Clear conversation"
              className={`hidden sm:inline-flex items-center justify-center rounded-xl border ${borderCol} ${subtlePillBg} p-1.5 text-[var(--text-3)] transition-colors hover:text-red-400`}
            >
              <Trash2 size={14} />
            </button>
          )}

          {headerRightSlot}
        </div>
      </header>

      {/* Collapsible Pinned Project Context Banner */}
      {contextOpen && (
        <div className={`shrink-0 border-b ${borderCol} ${subtlePillBg} px-4 py-3 sm:px-6`}>
          <div className="mx-auto max-w-3xl">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="ai-pinned-context"
                className="font-mono text-[11px] font-medium text-[var(--text-2)]"
              >
                Pinned Context (sent on every prompt in this chat)
              </label>
              <div className="flex items-center gap-3">
                {pinnedContext.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      handleMetaChange(model, preset, "");
                    }}
                    className="font-mono text-[10px] text-[var(--text-3)] hover:text-red-400"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setContextOpen(false)}
                  aria-label="Close context drawer"
                  className="text-[var(--text-3)] hover:text-[var(--text)]"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <textarea
              id="ai-pinned-context"
              rows={3}
              value={pinnedContext}
              onChange={(e) => handleMetaChange(model, preset, e.target.value)}
              placeholder="Paste schemas, types, repo constraints, or API signatures once here..."
              className={`w-full resize-y rounded-xl border ${borderCol} ${canvasBg} px-3 py-2 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none`}
            />
          </div>
        </div>
      )}

      {/* Main Centered Conversation Feed */}
      <div
        ref={scrollAreaRef}
        data-lenis-prevent
        onScroll={handleScrollViewport}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain touch-pan-y px-3 sm:px-6"
      >
        {messages.length === 0 ? (
          <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center py-8 text-center">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[var(--text)] sm:text-[28px]">
              What can I help with?
            </h2>
            <p className="mt-1.5 text-xs text-[var(--text-3)]">
              Using <span className="font-semibold text-[var(--text-2)]">{selectedModelMeta.label}</span>{" "}
              · {fastMode ? "Fast instant streaming" : "Deep thinking"}
            </p>

            <div className="mt-6 grid w-full grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
              {STARTER_CHIPS.map((chip) => (
                <button
                  key={chip.title}
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setInput(chip.prompt);
                    requestAnimationFrame(() => {
                      const ta = textareaRef.current;
                      if (ta) {
                        ta.focus();
                        resizeTextarea(ta);
                      }
                    });
                  }}
                  className={`rounded-2xl border ${borderCol} ${subtlePillBg} px-4 py-3 transition-colors hover:border-[var(--live)]/50`}
                >
                  <span className="block text-xs font-semibold text-[var(--text)]">
                    {chip.title}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-[var(--text-3)]">
                    {chip.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-3xl space-y-6 py-6">
            {messages.map((msg, idx) => {
              const text = extractMessageText(msg);
              const reasoning = extractReasoningText(msg);
              const isUser = msg.role === "user";
              const isLast = idx === messages.length - 1;
              const isStreamingThis = !isUser && isLast && isBusy;

              if (isUser) {
                return (
                  <div key={msg.id} className="group flex flex-col items-end">
                    <div
                      className={`max-w-[90%] sm:max-w-[78%] rounded-3xl ${bubbleBg} px-4 py-3 text-[var(--text)]`}
                    >
                      <MessageRenderer
                        content={text}
                        soundEnabled={soundEnabled}
                      />
                    </div>
                    {text.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(msg.id, text)}
                        className="mt-1 mr-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-3)] opacity-0 transition-opacity hover:text-[var(--text)] group-hover:opacity-100 focus:opacity-100"
                      >
                        {copiedId === msg.id ? (
                          <Check size={11} className="text-[var(--live)]" />
                        ) : (
                          <Copy size={11} />
                        )}
                        <span>{copiedId === msg.id ? "Copied" : "Copy"}</span>
                      </button>
                    )}
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex items-start gap-3 sm:gap-4">
                  <div
                    className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border ${borderCol} ${subtlePillBg} font-mono text-[11px] font-bold text-[var(--text)] ${
                      isStreamingThis ? "ring-2 ring-[var(--live)]/60" : ""
                    }`}
                    aria-hidden="true"
                  >
                    {selectedModelMeta.provider === "gemini" ? "G" : "O"}
                  </div>

                  <div className="min-w-0 flex-1">
                    {text.length === 0 && !reasoning ? (
                      <div className="flex items-center gap-2 py-1.5 font-mono text-xs text-[var(--text-3)]">
                        <span className="inline-block size-2 animate-pulse rounded-full bg-[var(--live)]" />
                        <span>
                          {fastMode
                            ? "Connecting..."
                            : "Thinking..."}
                        </span>
                      </div>
                    ) : (
                      <MessageRenderer
                        content={text}
                        reasoning={reasoning}
                        isStreaming={isStreamingThis}
                        soundEnabled={soundEnabled}
                      />
                    )}

                    {/* Subtle ChatGPT action strip */}
                    {!isStreamingThis && text.length > 0 && (
                      <div className="mt-2 flex items-center gap-2 text-[var(--text-3)]">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, text)}
                          aria-label="Copy response"
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] transition-colors hover:bg-[var(--ink-10)] hover:text-[var(--text)]"
                        >
                          {copiedId === msg.id ? (
                            <Check size={12} className="text-[var(--live)]" />
                          ) : (
                            <Copy size={12} />
                          )}
                          <span>{copiedId === msg.id ? "Copied" : "Copy"}</span>
                        </button>

                        {isLast && (
                          <button
                            type="button"
                            onClick={handleRegenerate}
                            aria-label="Regenerate response"
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 font-mono text-[11px] transition-colors hover:bg-[var(--ink-10)] hover:text-[var(--text)]"
                          >
                            <RefreshCw size={12} />
                            <span>Regenerate</span>
                          </button>
                        )}

                        <span className="ml-auto font-mono text-[10px]">
                          {selectedModelMeta.label}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {error && (
              <div
                role="alert"
                className="flex items-start justify-between gap-3 rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-[var(--text)]"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
                  <div className="space-y-1">
                    <p className="font-semibold">Response error</p>
                    <p className="font-mono text-[11px] text-[var(--text-2)]">
                      {error.message || "Unable to complete request."}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => clearError()}
                  className="shrink-0 rounded-lg border border-[var(--line)] px-2 py-1 font-mono text-[10px] text-[var(--text-2)] hover:text-[var(--text)]"
                >
                  Dismiss
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Sticky ChatGPT Pill Composer */}
      <div className="shrink-0 px-3 pb-3 pt-2 sm:px-6 sm:pb-4">
        <div className="mx-auto w-full max-w-3xl">
          <div
            className={`flex flex-col rounded-[26px] border ${borderCol} ${composerBg} px-3.5 pt-3 pb-2.5 shadow-sm focus-within:border-[var(--live)]/70`}
          >
            <label htmlFor="ai-prompt-composer" className="sr-only">
              Message
            </label>
            <textarea
              id="ai-prompt-composer"
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                resizeTextarea(e.target);
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  !e.shiftKey &&
                  !e.nativeEvent.isComposing
                ) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask anything or paste code..."
              className="max-h-[200px] min-h-[36px] w-full resize-none bg-transparent px-1 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none"
            />

            <div className="mt-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    attachInputRef.current?.click();
                  }}
                  title="Attach a code or log file (< 100KB)"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] text-[var(--text-2)] transition-colors hover:bg-[var(--ink-10)] hover:text-[var(--text)]"
                >
                  <Paperclip size={13} />
                  <span className="hidden sm:inline">File</span>
                </button>
                <input
                  ref={attachInputRef}
                  type="file"
                  accept=".ts,.tsx,.js,.jsx,.py,.sql,.json,.md,.txt,.log,.kt,.css,.html,.yaml,.yml"
                  onChange={(e) => void handleAttachCodeFile(e)}
                  className="sr-only"
                  aria-label="Attach code file"
                />

                <button
                  type="button"
                  onClick={handleInsertFence}
                  title="Insert TypeScript code block"
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] text-[var(--text-2)] transition-colors hover:bg-[var(--ink-10)] hover:text-[var(--text)]"
                >
                  <Code2 size={13} />
                  <span className="hidden sm:inline">Code</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setContextOpen((v) => !v);
                  }}
                  title="Pin persistent context"
                  className={`sm:hidden inline-flex items-center gap-1 rounded-full px-2 py-1 font-mono text-[11px] transition-colors ${
                    contextOpen || pinnedContext.trim()
                      ? "bg-[var(--live)]/15 text-[var(--live)]"
                      : "text-[var(--text-2)] hover:bg-[var(--ink-10)]"
                  }`}
                >
                  <Pin size={12} />
                </button>

                {attachNotice && (
                  <span className="font-mono text-[10px] text-[var(--live)]">
                    {attachNotice}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {isBusy ? (
                  <button
                    type="button"
                    onClick={() => {
                      playTactileClick(soundEnabled);
                      stop();
                    }}
                    aria-label="Stop generating"
                    className="flex size-8 items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)] transition-opacity hover:opacity-90"
                  >
                    <Square size={12} fill="currentColor" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSend}
                    disabled={!input.trim()}
                    aria-label="Send message"
                    className="flex size-8 items-center justify-center rounded-full bg-[var(--text)] text-[var(--bg)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ArrowUp size={16} strokeWidth={2.4} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <p className="mt-1.5 text-center font-mono text-[10px] text-[var(--text-3)]">
            Enter to send · Shift+Enter newline · Saved locally in browser
          </p>
        </div>
      </div>
    </div>
  );
}
