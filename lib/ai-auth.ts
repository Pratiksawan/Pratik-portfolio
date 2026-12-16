import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import {
  type AiProviderId,
  isValidGeminiKey,
  isValidOpenAiKey,
} from "@/lib/ai-models";

export const AI_SESSION_COOKIE = "ps_ai_session";
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

function getPasscode(): string {
  return (process.env.AI_STUDIO_PASSCODE ?? "").trim();
}

function getServerOpenAiKey(): string {
  return (process.env.OPENAI_API_KEY ?? "").trim();
}

function getServerGeminiKey(): string {
  return (
    process.env.GEMINI_API_KEY ??
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ??
    ""
  ).trim();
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
  openaiServerConfigured: boolean;
  geminiServerConfigured: boolean;
  serverKeyLockedWithoutPasscode: boolean;
}

export function getAiAuthStatus(req: NextRequest): AiAuthStatus {
  const passcode = getPasscode();
  const openaiKey = getServerOpenAiKey();
  const geminiKey = getServerGeminiKey();
  const token = req.cookies.get(AI_SESSION_COOKIE)?.value;

  const passcodeRequired = passcode.length > 0;
  const unlocked = passcodeRequired ? verifySessionToken(token) : false;

  return {
    passcodeRequired,
    unlocked,
    openaiServerConfigured: openaiKey.length > 0 && passcodeRequired,
    geminiServerConfigured: geminiKey.length > 0 && passcodeRequired,
    serverKeyLockedWithoutPasscode:
      (openaiKey.length > 0 || geminiKey.length > 0) && !passcodeRequired,
  };
}

export type ResolvedAiAccess =
  | { ok: true; apiKey: string; authMode: "server-passcode" | "client-byok" }
  | { ok: false; status: number; error: string };

function readProviderHeaderKey(
  req: NextRequest,
  provider: AiProviderId,
): string {
  const raw =
    provider === "gemini"
      ? req.headers.get("x-gemini-api-key")
      : req.headers.get("x-openai-api-key");
  return (raw ?? "").trim();
}

function validateProviderPrefix(
  provider: AiProviderId,
  key: string,
): boolean {
  if (provider === "gemini") return isValidGeminiKey(key);
  return isValidOpenAiKey(key);
}

export function resolveAiRequestAccess(
  req: NextRequest,
  provider: AiProviderId,
): ResolvedAiAccess {
  const passcode = getPasscode();
  const headerKey = readProviderHeaderKey(req, provider);
  const serverKey =
    provider === "gemini" ? getServerGeminiKey() : getServerOpenAiKey();
  const providerLabel = provider === "gemini" ? "Gemini" : "OpenAI";

  if (passcode.length > 0) {
    const token = req.cookies.get(AI_SESSION_COOKIE)?.value;
    if (!verifySessionToken(token)) {
      return {
        ok: false,
        status: 401,
        error: "Session locked. Passcode required.",
      };
    }

    if (headerKey) {
      if (!validateProviderPrefix(provider, headerKey)) {
        return {
          ok: false,
          status: 400,
          error: `Provided ${providerLabel} session key format is invalid.`,
        };
      }
      return { ok: true, apiKey: headerKey, authMode: "client-byok" };
    }

    if (serverKey) {
      return { ok: true, apiKey: serverKey, authMode: "server-passcode" };
    }

    const expectedEnv =
      provider === "gemini" ? "GEMINI_API_KEY" : "OPENAI_API_KEY";
    return {
      ok: false,
      status: 400,
      error: `No ${providerLabel} key configured. Set ${expectedEnv} in Vercel or add a ${providerLabel} session key under API Keys.`,
    };
  }

  // Never expose server credentials without AI_STUDIO_PASSCODE configured.
  if (headerKey) {
    if (!validateProviderPrefix(provider, headerKey)) {
      return {
        ok: false,
        status: 400,
        error: `Provided ${providerLabel} session key format is invalid.`,
      };
    }
    return { ok: true, apiKey: headerKey, authMode: "client-byok" };
  }

  return {
    ok: false,
    status: 401,
    error: `Session token required for ${providerLabel}.`,
  };
}

export const AI_SESSION_MAX_AGE_SECONDS = Math.floor(SESSION_TTL_MS / 1000);
