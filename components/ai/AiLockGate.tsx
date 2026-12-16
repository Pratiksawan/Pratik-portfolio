"use client";

import { useState } from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import type { AiAuthStatus } from "@/lib/ai-auth";
import { playTactileClick } from "@/lib/sound";

interface AiLockGateProps {
  authStatus: AiAuthStatus;
  hasSessionKey: boolean;
  soundEnabled: boolean;
  onPasscodeSuccess: () => void;
  onSaveSessionKey: (key: string) => void;
}

export default function AiLockGate({
  authStatus,
  hasSessionKey,
  soundEnabled,
  onPasscodeSuccess,
  onSaveSessionKey,
}: AiLockGateProps) {
  const [mode, setMode] = useState<"passcode" | "byok">(
    authStatus.passcodeRequired ? "passcode" : "byok",
  );
  const [passcode, setPasscode] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showSecret, setShowSecret] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePasscodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim() || submitting) return;
    playTactileClick(soundEnabled);
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/ai/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { error?: string; unlocked?: boolean };
      if (!res.ok || !data.unlocked) {
        setError(data.error ?? "Unable to unlock studio.");
        return;
      }
      setPasscode("");
      onPasscodeSuccess();
    } catch {
      setError("Network error while verifying passcode.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleByokSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKey.trim();
    if (!trimmed.startsWith("sk-")) {
      setError("OpenAI API keys must start with 'sk-'.");
      return;
    }
    playTactileClick(soundEnabled, 780);
    setError(null);
    setApiKey("");
    onSaveSessionKey(trimmed);
  };

  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="studio-window overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] shadow-xl">
        {/* Cabinet header bar */}
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--bg-sunk)] px-5 py-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium text-[var(--text-2)]">
            <Lock size={13} className="text-[var(--live)]" />
            <span>BRANCH IDENTITY · PORTFOLIO WITH AI</span>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--bg)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--text-3)]">
            <span className="size-1.5 rounded-full bg-amber-400" />
            Locked
          </span>
        </div>

        <div className="space-y-5 p-5 sm:p-7">
          <div>
            <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[var(--text)]">
              Unlock your private coding studio
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-2)]">
              Your main portfolio stays clean on <span className="font-mono text-xs text-[var(--text)]">main</span>. This{" "}
              <span className="font-mono text-xs text-[var(--live)]">portfolio-with-ai</span> gate keeps OpenAI requests private so public visitors cannot drain API credits.
            </p>
          </div>

          {authStatus.serverKeyLockedWithoutPasscode && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text)]">
              <AlertCircle size={15} className="mt-0.5 shrink-0 text-amber-400" />
              <p>
                An <code className="font-mono">OPENAI_API_KEY</code> exists on the server, but{" "}
                <code className="font-mono">AI_STUDIO_PASSCODE</code> is not set yet. For safety, server keys stay disabled until{" "}
                <code className="font-mono">AI_STUDIO_PASSCODE</code> is added in Vercel Preview env vars. Meanwhile, you can use Session Key (BYOK) below.
              </p>
            </div>
          )}

          {/* Mode Toggle Pills */}
          <div
            role="tablist"
            aria-label="Unlock method"
            className="grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "passcode"}
              onClick={() => {
                playTactileClick(soundEnabled);
                setError(null);
                setMode("passcode");
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-mono text-[11px] font-medium transition-colors ${
                mode === "passcode"
                  ? "bg-[var(--bg-elev)] text-[var(--text)] shadow-sm ring-1 ring-[var(--line-2)]"
                  : "text-[var(--text-3)] hover:text-[var(--text)]"
              }`}
            >
              <ShieldCheck size={13} className={mode === "passcode" ? "text-[var(--live)]" : ""} />
              <span>Passcode</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={mode === "byok"}
              onClick={() => {
                playTactileClick(soundEnabled);
                setError(null);
                setMode("byok");
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 font-mono text-[11px] font-medium transition-colors ${
                mode === "byok"
                  ? "bg-[var(--bg-elev)] text-[var(--text)] shadow-sm ring-1 ring-[var(--line-2)]"
                  : "text-[var(--text-3)] hover:text-[var(--text)]"
              }`}
            >
              <KeyRound size={13} className={mode === "byok" ? "text-[var(--live)]" : ""} />
              <span>Session Key (BYOK)</span>
            </button>
          </div>

          {mode === "passcode" ? (
            <form onSubmit={handlePasscodeSubmit} className="space-y-3.5">
              {!authStatus.passcodeRequired && (
                <div className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-2)]">
                  Passcode login activates once <code className="font-mono text-[var(--text)]">AI_STUDIO_PASSCODE</code> and{" "}
                  <code className="font-mono text-[var(--text)]">OPENAI_API_KEY</code> are set in Vercel Preview environment variables. Use{" "}
                  <strong className="text-[var(--text)]">Session Key (BYOK)</strong> right now without waiting.
                </div>
              )}

              <div>
                <label
                  htmlFor="ai-studio-passcode"
                  className="mb-1.5 block font-mono text-[11px] font-medium text-[var(--text-2)]"
                >
                  Studio Passcode
                </label>
                <div className="relative">
                  <input
                    id="ai-studio-passcode"
                    type={showSecret ? "text" : "password"}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    disabled={!authStatus.passcodeRequired || submitting}
                    placeholder={
                      authStatus.passcodeRequired
                        ? "Enter your studio passcode..."
                        : "Set AI_STUDIO_PASSCODE in Vercel Preview first"
                    }
                    className="w-full rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3.5 py-2.5 pr-10 font-mono text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none disabled:opacity-55"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? "Hide passcode" : "Show passcode"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-3)] hover:text-[var(--text)]"
                  >
                    {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="font-mono text-xs text-[var(--accent)]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!authStatus.passcodeRequired || !passcode.trim() || submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--live)] px-4 py-2.5 font-sans text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ShieldCheck size={16} />
                <span>{submitting ? "Verifying..." : "Unlock with Passcode"}</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleByokSubmit} className="space-y-3.5">
              <div className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--text-2)]">
                Paste your own OpenAI API key (<code className="font-mono text-[var(--text)]">sk-...</code>). It stays strictly inside{" "}
                <code className="font-mono text-[var(--text)]">sessionStorage</code> for this browser tab and automatically clears when you close the tab.
              </div>

              <div>
                <label
                  htmlFor="ai-byok-key"
                  className="mb-1.5 block font-mono text-[11px] font-medium text-[var(--text-2)]"
                >
                  OpenAI API Key {hasSessionKey ? "(Currently Loaded)" : ""}
                </label>
                <div className="relative">
                  <input
                    id="ai-byok-key"
                    type={showSecret ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-proj-..."
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3.5 py-2.5 pr-10 font-mono text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? "Hide key" : "Show key"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-3)] hover:text-[var(--text)]"
                  >
                    {showSecret ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="font-mono text-xs text-[var(--accent)]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!apiKey.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--live)] px-4 py-2.5 font-sans text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <KeyRound size={16} />
                <span>Start Browser Session</span>
              </button>
            </form>
          )}

          {/* Office Passcode Deployment Guide */}
          <details className="rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] px-3.5 py-2.5 text-xs">
            <summary className="flex cursor-pointer items-center gap-2 font-mono text-[11px] font-medium text-[var(--text-2)]">
              <Terminal size={12} className="text-[var(--live)]" />
              <span>Office zero-key setup (Vercel Preview Env Vars)</span>
            </summary>
            <div className="mt-2.5 space-y-1.5 leading-relaxed text-[var(--text-2)]">
              <p>
                1. Open <strong className="text-[var(--text)]">Vercel Dashboard → pratik-portfolio → Settings → Environment Variables</strong>.
              </p>
              <p>
                2. Add <code className="font-mono text-[var(--text)]">OPENAI_API_KEY</code> and{" "}
                <code className="font-mono text-[var(--text)]">AI_STUDIO_PASSCODE</code> scoped only to{" "}
                <strong className="text-[var(--text)]">Preview</strong> (branch <code className="font-mono">portfolio-with-ai</code>).
              </p>
              <p>
                3. Redeploy the preview once — after that, just unlock with your passcode at the office and your API key never leaves Vercel servers.
              </p>
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
