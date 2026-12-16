"use client";

import { useState } from "react";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
import type { AiAuthStatus } from "@/lib/ai-auth";
import { type AiProviderId, detectTokenProvider } from "@/lib/ai-models";
import { playTactileClick } from "@/lib/sound";

interface AiLockGateProps {
  authStatus: AiAuthStatus;
  hasAnySessionKey: boolean;
  soundEnabled: boolean;
  onPasscodeSuccess: () => void;
  onSaveSessionToken: (provider: AiProviderId, token: string) => void;
}

export default function AiLockGate({
  authStatus,
  hasAnySessionKey,
  soundEnabled,
  onPasscodeSuccess,
  onSaveSessionToken,
}: AiLockGateProps) {
  const [showTokenFallback, setShowTokenFallback] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [accessToken, setAccessToken] = useState("");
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
      const res = await fetch("/api/workspace/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = (await res.json()) as { error?: string; unlocked?: boolean };
      if (!res.ok || !data.unlocked) {
        setError(data.error ?? "Invalid passcode.");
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

  const handleTokenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = accessToken.trim();
    const detected = detectTokenProvider(trimmed);
    if (!detected) {
      setError("Enter a valid sk-..., AIza..., or AQ.... access token.");
      return;
    }
    playTactileClick(soundEnabled, 780);
    setError(null);
    setAccessToken("");
    onSaveSessionToken(detected, trimmed);
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="overflow-hidden rounded-2xl border border-[var(--line-2)] bg-[var(--bg-elev)] shadow-sm">
        <div className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--bg-sunk)] px-5 py-3">
          <div className="flex items-center gap-2 font-mono text-[11px] font-medium text-[var(--text-2)]">
            <Lock size={13} className="text-[var(--text-3)]" />
            <span>PRIVATE NOTES</span>
          </div>
          <span className="font-mono text-[10px] text-[var(--text-3)]">
            Locked
          </span>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--text)]">
              Access restricted
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-2)]">
              Enter your passcode to view personal scratchpad notes.
            </p>
          </div>

          {!showTokenFallback ? (
            <form onSubmit={handlePasscodeSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="workspace-passcode"
                  className="mb-1.5 block font-mono text-[11px] font-medium text-[var(--text-2)]"
                >
                  Passcode
                </label>
                <div className="relative">
                  <input
                    id="workspace-passcode"
                    type={showSecret ? "text" : "password"}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    disabled={!authStatus.passcodeRequired || submitting}
                    placeholder={
                      authStatus.passcodeRequired
                        ? "Enter passcode..."
                        : "Passcode not configured yet"
                    }
                    className="w-full rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3.5 py-2.5 pr-10 font-mono text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none disabled:opacity-60"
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
                <ShieldCheck size={15} />
                <span>{submitting ? "Verifying..." : "Unlock"}</span>
              </button>

              {!authStatus.passcodeRequired && (
                <button
                  type="button"
                  onClick={() => {
                    playTactileClick(soundEnabled);
                    setError(null);
                    setShowTokenFallback(true);
                  }}
                  className="block w-full pt-1 text-center font-mono text-[11px] text-[var(--text-3)] underline decoration-[var(--line-2)] underline-offset-4 hover:text-[var(--text)]"
                >
                  Use session token instead
                </button>
              )}
            </form>
          ) : (
            <form onSubmit={handleTokenSubmit} className="space-y-3">
              <div>
                <label
                  htmlFor="workspace-session-token"
                  className="mb-1.5 block font-mono text-[11px] font-medium text-[var(--text-2)]"
                >
                  Session Token {hasAnySessionKey ? "(Loaded)" : ""}
                </label>
                <div className="relative">
                  <input
                    id="workspace-session-token"
                    type={showSecret ? "text" : "password"}
                    value={accessToken}
                    onChange={(e) => setAccessToken(e.target.value)}
                    placeholder="sk-..., AIza..., or AQ...."
                    autoComplete="off"
                    spellCheck={false}
                    className="w-full rounded-xl border border-[var(--line-2)] bg-[var(--bg-sunk)] px-3.5 py-2.5 pr-10 font-mono text-sm text-[var(--text)] placeholder:text-[var(--text-3)] focus:border-[var(--live)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? "Hide token" : "Show token"}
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
                disabled={!accessToken.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--live)] px-4 py-2.5 font-sans text-sm font-semibold text-[var(--bg)] transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <KeyRound size={15} />
                <span>Unlock Session</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playTactileClick(soundEnabled);
                  setError(null);
                  setShowTokenFallback(false);
                }}
                className="block w-full pt-1 text-center font-mono text-[11px] text-[var(--text-3)] underline decoration-[var(--line-2)] underline-offset-4 hover:text-[var(--text)]"
              >
                Back to passcode
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
