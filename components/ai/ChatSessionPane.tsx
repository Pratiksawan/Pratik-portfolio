"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  KeyRound,
  Pin,
  RefreshCw,
  Send,
  Sparkles,
  Square,
  Trash2,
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
  soundEnabled: boolean;
  onOpenKeysPanel: () => void;
  onUpdateThread: (next: AiChatThread) => void;
  onClearMessages: () => void;
}

const STARTER_PROMPTS = [
  {
    title: "Debug stack trace",
    prompt:
      "I am hitting an unexpected bug. Find the root cause first and give the cleanest minimal patch:\n\n```ts\n// paste function or error stack here\n```",
  },
  {
    title: "Refactor TypeScript",
    prompt:
      "Refactor this TypeScript module to remove duplicated logic, tighten types, and keep behavior identical:\n\n```ts\n// paste module here\n```",
  },
  {
    title: "Review API / SQL",
    prompt:
      "Check this API handler or SQL query for race conditions, N+1 queries, and edge-case failure paths:\n\n```sql\n-- paste SQL or endpoint here\n```",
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
  soundEnabled,
  onOpenKeysPanel,
  onUpdateThread,
  onClearMessages,
}: ChatSessionPaneProps) {
  const [input, setInput] = useState("");
  const [model, setModel] = useState(thread.model);
  const [preset, setPreset] = useState(thread.preset);
  const [pinnedContext, setPinnedContext] = useState(thread.pinnedContext);
  const [contextOpen, setContextOpen] = useState(
    thread.pinnedContext.trim().length > 0,
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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
        : "New coding session";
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

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages.length, status]);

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
      title:
        messages.length > 0
          ? deriveThreadTitle(messages)
          : "New coding session",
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

    void sendMessage(
      { text: trimmed },
      {
        headers: buildSessionHeaders(sessionKeys),
        body: {
          model,
          pinnedContext,
          preset,
        },
      },
    );
    setInput("");
  };

  const handleRegenerate = () => {
    if (isBusy || messages.length === 0) return;
    playTactileClick(soundEnabled);
    if (error) clearError();
    void regenerate({
      headers: buildSessionHeaders(sessionKeys),
      body: {
        model,
        pinnedContext,
        preset,
      },
    });
  };

  const handleInsertFence = () => {
    playTactileClick(soundEnabled);
    const ta = textareaRef.current;
    const prefix = input.trim().length > 0 ? `${input.trimEnd()}\n\n` : "";
    const snippet = `${prefix}\`\`\`ts\n\n\`\`\`\n`;
    setInput(snippet);
    requestAnimationFrame(() => {
      if (!ta) return;
      ta.focus();
      const cursorPos = prefix.length + 6;
      ta.setSelectionRange(cursorPos, cursorPos);
    });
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

  return (
    <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] shadow-lg">
      {/* Top Toolbar: Model + Key Readiness + Presets + Pinned Context */}
      <div className="flex flex-col gap-3 border-b border-[var(--line)] bg-[var(--bg-sunk)] px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <label htmlFor="ai-model-select" className="sr-only">
              AI Model
            </label>
            <select
              id="ai-model-select"
              value={model}
              onChange={(e) => {
                playTactileClick(soundEnabled);
                handleMetaChange(e.target.value, preset, pinnedContext);
              }}
              className="max-w-full rounded-xl border border-[var(--line-2)] bg-[var(--bg-elev)] px-3 py-1.5 font-mono text-xs font-medium text-[var(--text)] focus:border-[var(--live)] focus:outline-none"
            >
              <optgroup label="OpenAI">
                {OPENAI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} · {m.badge}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Google Gemini">
                {GEMINI_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} · {m.badge}
                  </option>
                ))}
              </optgroup>
            </select>

            {!hasSelectedProviderKey && (
              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled);
                  onOpenKeysPanel();
                }}
                className="inline-flex items-center gap-1 rounded-full border border-amber-500/50 bg-amber-500/15 px-2.5 py-1 font-mono text-[10px] font-medium text-[var(--text)] transition-colors hover:bg-amber-500/25"
              >
                <KeyRound size={11} className="text-amber-500" />
                <span>
                  Add {selectedModelMeta.provider === "gemini" ? "Gemini" : "OpenAI"} key
                </span>
              </button>
            )}

            <span className="hidden text-xs text-[var(--text-3)] md:inline">
              {selectedModelMeta.summary}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playTactileClick(soundEnabled);
                setContextOpen((v) => !v);
              }}
              aria-expanded={contextOpen}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                contextOpen || pinnedContext.trim().length > 0
                  ? "border-[var(--live)]/50 bg-[var(--live)]/10 text-[var(--text)]"
                  : "border-[var(--line-2)] bg-[var(--bg-elev)] text-[var(--text-2)] hover:text-[var(--text)]"
              }`}
            >
              <Pin
                size={12}
                className={pinnedContext.trim() ? "text-[var(--live)]" : ""}
              />
              <span>
                Pinned Context
                {pinnedContext.trim()
                  ? ` (${pinnedContext.trim().length.toLocaleString()} ch)`
                  : ""}
              </span>
            </button>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearCurrent}
                aria-label="Clear messages in this session"
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-3)] transition-colors hover:border-red-400/50 hover:text-red-400"
              >
                <Trash2 size={12} />
                <span className="hidden sm:inline">Clear</span>
              </button>
            )}
          </div>
        </div>

        {/* Preset Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {CODING_PRESETS.map((p) => {
            const active = preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                title={p.hint}
                onClick={() => {
                  playTactileClick(soundEnabled);
                  handleMetaChange(model, p.id, pinnedContext);
                  if (!input.trim() && p.starterPrompt) {
                    setInput(p.starterPrompt);
                  }
                }}
                className={`rounded-full px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "bg-[var(--text)] font-semibold text-[var(--bg)]"
                    : "border border-[var(--line)] bg-[var(--bg-elev)] text-[var(--text-2)] hover:border-[var(--line-2)] hover:text-[var(--text)]"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Collapsible Pinned Project / File Context */}
        {contextOpen && (
          <div className="rounded-xl border border-[var(--line-2)] bg-[var(--bg-elev)] p-3">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="ai-pinned-context"
                className="font-mono text-[11px] font-medium text-[var(--text-2)]"
              >
                Persistent Project Context (injected on every turn in this thread)
              </label>
              {pinnedContext.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    handleMetaChange(model, preset, "");
                  }}
                  className="font-mono text-[10px] text-[var(--text-3)] hover:text-[var(--text)]"
                >
                  Clear context
                </button>
              )}
            </div>
            <textarea
              id="ai-pinned-context"
              rows={4}
              value={pinnedContext}
              onChange={(e) => handleMetaChange(model, preset, e.target.value)}
              placeholder="Paste your repo stack, DB schema, TypeScript types, API contracts, or constraints here once — every follow-up prompt in this thread will retain this context."
              className="w-full resize-y rounded-lg border border-[var(--line)] bg-[var(--bg-sunk)] px-3 py-2 font-mono text-xs leading-relaxed text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Chat Viewport */}
      <div className="min-h-[340px] max-h-[60vh] flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6">
        {messages.length === 0 ? (
          <div className="mx-auto max-w-2xl py-6 text-center">
            <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-2xl border border-[var(--line-2)] bg-[var(--bg-sunk)] text-[var(--live)]">
              <Sparkles size={18} />
            </div>
            <h3 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--text)]">
              Paste code, stack traces, or SQL to begin
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-2)]">
              Switch seamlessly between OpenAI and Gemini models. Every turn stays in browser IndexedDB with pinned context retained across reloads.
            </p>
            <div className="mt-5 grid gap-2.5 text-left sm:grid-cols-3">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.title}
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setInput(item.prompt);
                    textareaRef.current?.focus();
                  }}
                  className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-3 transition-colors hover:border-[var(--live)]/60 hover:bg-[var(--bg)]"
                >
                  <span className="block font-mono text-[11px] font-semibold text-[var(--text)]">
                    {item.title}
                  </span>
                  <span className="mt-1 block line-clamp-2 text-[11px] text-[var(--text-3)]">
                    Click to load fenced snippet template
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const text = extractMessageText(msg);
            const reasoning = extractReasoningText(msg);
            const isUser = msg.role === "user";
            const isLast = idx === messages.length - 1;
            const showStreamingCursor = !isUser && isLast && isBusy;

            return (
              <article
                key={msg.id}
                className={`rounded-2xl border px-4 py-3.5 sm:px-5 ${
                  isUser
                    ? "border-[var(--line-2)] bg-[var(--bg-sunk)]"
                    : "border-[var(--line)] bg-[var(--bg)]"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span
                      className={`inline-flex size-2 rounded-full ${
                        isUser ? "bg-[var(--text-3)]" : "bg-[var(--live)]"
                      }`}
                    />
                    <span className="font-semibold text-[var(--text)]">
                      {isUser ? "Pratik" : selectedModelMeta.label}
                    </span>
                    {showStreamingCursor && (
                      <span className="rounded-full bg-[var(--live)]/15 px-2 py-0.5 text-[10px] text-[var(--live)]">
                        generating...
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!isUser && isLast && !isBusy && (
                      <button
                        type="button"
                        onClick={handleRegenerate}
                        aria-label="Regenerate response"
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2 py-1 font-mono text-[10px] text-[var(--text-3)] transition-colors hover:text-[var(--text)]"
                      >
                        <RefreshCw size={11} />
                        <span>Retry</span>
                      </button>
                    )}

                    {text.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleCopyMessage(msg.id, text)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] px-2 py-1 font-mono text-[10px] text-[var(--text-3)] transition-colors hover:text-[var(--text)]"
                      >
                        {copiedId === msg.id ? (
                          <Check size={11} className="text-[var(--live)]" />
                        ) : (
                          <Copy size={11} />
                        )}
                        <span>{copiedId === msg.id ? "Copied" : "Copy all"}</span>
                      </button>
                    )}
                  </div>
                </div>

                {text.length === 0 && !reasoning ? (
                  <p className="font-mono text-xs text-[var(--text-3)]">
                    Waiting for tokens...
                  </p>
                ) : (
                  <MessageRenderer
                    content={text}
                    reasoning={reasoning}
                    soundEnabled={soundEnabled}
                  />
                )}
              </article>
            );
          })
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-xs text-[var(--text)]"
          >
            <div className="flex items-start gap-2">
              <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
              <div className="space-y-1">
                <p className="font-semibold">Request failed</p>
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

        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-[var(--line)] bg-[var(--bg-sunk)] p-3.5 sm:p-4">
        <div className="overflow-hidden rounded-xl border border-[var(--line-2)] bg-[var(--bg-elev)] focus-within:border-[var(--live)]">
          <label htmlFor="ai-prompt-composer" className="sr-only">
            Coding prompt or pasted snippet
          </label>
          <textarea
            id="ai-prompt-composer"
            ref={textareaRef}
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Paste code, logs, or ask a coding follow-up... (Ctrl+Enter or Cmd+Enter to send)"
            className="w-full resize-y bg-transparent px-3.5 pt-3 pb-2 font-mono text-[13px] leading-relaxed text-[var(--text)] placeholder:text-[var(--text-3)] focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] bg-[var(--bg-sunk)] px-3 py-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleInsertFence}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--bg-elev)] px-2.5 py-1 font-mono text-[11px] text-[var(--text-2)] transition-colors hover:border-[var(--line-2)] hover:text-[var(--text)]"
              >
                <Code2 size={12} />
                <span>Insert ```ts block</span>
              </button>
              <span className="hidden font-mono text-[10px] text-[var(--text-3)] sm:inline">
                Ctrl+↵ to send · Multi-turn memory active
              </span>
            </div>

            <div className="flex items-center gap-2">
              {isBusy ? (
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    stop();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-400/50 bg-red-500/15 px-3.5 py-1.5 font-sans text-xs font-semibold text-[var(--text)] transition-colors hover:bg-red-500/25"
                >
                  <Square size={12} fill="currentColor" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--live)] px-4 py-1.5 font-sans text-xs font-semibold text-[var(--bg)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Send size={13} />
                  <span>Send</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
