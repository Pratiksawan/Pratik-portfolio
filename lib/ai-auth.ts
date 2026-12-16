import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";

export const AI_SESSION_COOKIE = "ps_ai_session";
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

function getPasscode(): string {
  return (process.env.AI_STUDIO_PASSCODE ?? "").trim();
}

function getServerApiKey(): string {
  return (process.env.OPENAI_API_KEY ?? "").trim();
}

function getSessionSecret(): string {
  return (
    process.env.AI_STUDIO_SESSION_SECRET ??
    process.env.AI_STUDIO_PASSCODE ??
    ""
  ).trim();
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function safeStringEqual(a: string, b: string): boolean {
  if (!a || !b) return false;
  return timingSafeEqual(sha256(a), sha256(b));
}

export function verifyPasscode(candidate: string): boolean {
  const expected = getPasscode();
  if (!expected) return false;
  return safeStringEqual(candidate.trim(), expected);
}

export function createSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const issuedAt = String(Date.now());
  const nonce = randomBytes(16).toString("hex");
  const payload = `${issuedAt}.${nonce}`;
  const sig = createHmac("sha256", secret).update(payload).digest("hex");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const secret = getSessionSecret();
  if (!secret || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [issuedAtStr, nonce, providedSig] = parts;
  if (!issuedAtStr || !nonce || !providedSig) return false;

  const issuedAt = Number(issuedAtStr);
  if (!Number.isFinite(issuedAt)) return false;

  const ageMs = Date.now() - issuedAt;
  if (ageMs < -60_000 || ageMs > SESSION_TTL_MS) return false;

  const expectedSig = createHmac("sha256", secret)
    .update(`${issuedAtStr}.${nonce}`)
    .digest("hex");

  return safeStringEqual(providedSig, expectedSig);
}

export interface AiAuthStatus {
  passcodeRequired: boolean;
  unlocked: boolean;
  serverKeyConfigured: boolean;
  serverKeyLockedWithoutPasscode: boolean;
}

export function getAiAuthStatus(req: NextRequest): AiAuthStatus {
  const passcode = getPasscode();
  const serverKey = getServerApiKey();
  const token = req.cookies.get(AI_SESSION_COOKIE)?.value;

  const passcodeRequired = passcode.length > 0;
  const unlocked = passcodeRequired ? verifySessionToken(token) : false;

  return {
    passcodeRequired,
    unlocked,
    // Only report ready server key availability cleanly; never leak the key itself
    serverKeyConfigured: serverKey.length > 0 && passcodeRequired,
    serverKeyLockedWithoutPasscode: serverKey.length > 0 && !passcodeRequired,
  };
}

export type ResolvedAiAccess =
  | { ok: true; apiKey: string; authMode: "server-passcode" | "client-byok" }
  | { ok: false; status: number; error: string };

export function resolveAiRequestAccess(req: NextRequest): ResolvedAiAccess {
  const passcode = getPasscode();
  const serverKey = getServerApiKey();
  const headerKey = (req.headers.get("x-openai-api-key") ?? "").trim();

  if (passcode.length > 0) {
    const token = req.cookies.get(AI_SESSION_COOKIE)?.value;
    if (!verifySessionToken(token)) {
      return {
        ok: false,
        status: 401,
        error: "Session locked. Enter your AI studio passcode to unlock.",
      };
    }

    if (headerKey) {
      if (!headerKey.startsWith("sk-")) {
        return {
          ok: false,
          status: 400,
          error: "Provided session OpenAI key does not start with 'sk-'.",
        };
      }
      return { ok: true, apiKey: headerKey, authMode: "client-byok" };
    }

    if (serverKey) {
      return { ok: true, apiKey: serverKey, authMode: "server-passcode" };
    }

    return {
      ok: false,
      status: 400,
      error:
        "No OPENAI_API_KEY configured on this Preview deployment yet. Add OPENAI_API_KEY in Vercel Preview settings or enter your session key in BYOK mode.",
    };
  }

  // If AI_STUDIO_PASSCODE is unset, never auto-spend server credentials publicly;
  // allow immediate use with an explicit per-browser session OpenAI API key.
  if (headerKey) {
    if (!headerKey.startsWith("sk-")) {
      return {
        ok: false,
        status: 400,
        error: "Provided session OpenAI key does not start with 'sk-'.",
      };
    }
    return { ok: true, apiKey: headerKey, authMode: "client-byok" };
  }

  return {
    ok: false,
    status: 401,
    error:
      "AI studio is locked. Set AI_STUDIO_PASSCODE + OPENAI_API_KEY in Vercel Preview env, or paste your own OpenAI key (sk-...) for this browser session.",
  };
}

export const AI_SESSION_MAX_AGE_SECONDS = Math.floor(SESSION_TTL_MS / 1000);
