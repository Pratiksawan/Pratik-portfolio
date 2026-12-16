export type AiProviderId = "openai" | "gemini";

export interface AiModelOption {
  id: string;
  provider: AiProviderId;
  label: string;
  badge: string;
  summary: string;
  reasoning?: boolean;
}

export const AI_MODELS: readonly AiModelOption[] = [
  {
    id: "gpt-5-mini",
    provider: "openai",
    label: "GPT-5 Mini",
    badge: "Default",
    summary: "Fast, sharp daily coding & refactoring at low token cost",
  },
  {
    id: "gpt-5.4-mini",
    provider: "openai",
    label: "GPT-5.4 Mini",
    badge: "Fast · New",
    summary: "Quick structured TypeScript/React edits & bug fixes",
  },
  {
    id: "gpt-5.4",
    provider: "openai",
    label: "GPT-5.4",
    badge: "Flagship",
    summary: "Deep architecture, multi-file fixes & tricky debugging",
  },
  {
    id: "gpt-5.3-codex",
    provider: "openai",
    label: "GPT-5.3 Codex",
    badge: "Codex",
    summary: "Dedicated software-engineering & patch generation",
  },
  {
    id: "gpt-5-codex",
    provider: "openai",
    label: "GPT-5 Codex",
    badge: "Codex",
    summary: "End-to-end backend, API & test suite generation",
  },
  {
    id: "o4-mini",
    provider: "openai",
    label: "o4-mini",
    badge: "Reasoning",
    summary: "Step-by-step reasoning for algorithms & race conditions",
    reasoning: true,
  },
  {
    id: "gpt-4.1-mini",
    provider: "openai",
    label: "GPT-4.1 Mini",
    badge: "Low Latency",
    summary: "Snappy small edits, regexes & syntax conversions",
  },
  {
    id: "gpt-4.1",
    provider: "openai",
    label: "GPT-4.1",
    badge: "Long Context",
    summary: "Large pasted modules & multi-file context synthesis",
  },
  {
    id: "gemini-2.5-flash",
    provider: "gemini",
    label: "Gemini 2.5 Flash",
    badge: "Fast · Free Tier",
    summary: "High-speed Gemini coding & reasoning with generous AI Studio quota",
    reasoning: true,
  },
  {
    id: "gemini-2.5-pro",
    provider: "gemini",
    label: "Gemini 2.5 Pro",
    badge: "Gemini Pro",
    summary: "Deep code architecture, refactoring & long-context debugging",
    reasoning: true,
  },
  {
    id: "gemini-2.5-flash-lite",
    provider: "gemini",
    label: "Gemini 2.5 Flash Lite",
    badge: "Ultra Fast",
    summary: "Lightweight quick checks & boilerplate edits",
  },
  {
    id: "gemini-3-flash-preview",
    provider: "gemini",
    label: "Gemini 3 Flash",
    badge: "Gen 3 Preview",
    summary: "Next-gen fast Gemini preview for coding & analysis",
    reasoning: true,
  },
  {
    id: "gemini-3.1-pro-preview",
    provider: "gemini",
    label: "Gemini 3.1 Pro",
    badge: "Flagship Preview",
    summary: "Latest Gemini reasoning & software engineering preview",
    reasoning: true,
  },
] as const;

export const DEFAULT_OPENAI_MODEL_ID = "gpt-5-mini";
export const DEFAULT_GEMINI_MODEL_ID = "gemini-2.5-flash";
export const DEFAULT_AI_MODEL_ID = DEFAULT_OPENAI_MODEL_ID;

export const ALLOWED_AI_MODEL_IDS = new Set(AI_MODELS.map((m) => m.id));

export function resolveModelMeta(modelId?: string): AiModelOption {
  const clean = (modelId ?? "").trim();
  return AI_MODELS.find((m) => m.id === clean) ?? AI_MODELS[0];
}

export function resolveModelProvider(modelId?: string): AiProviderId {
  return resolveModelMeta(modelId).provider;
}

export function buildGoogleThinkingConfig(
  modelId: string,
  fastMode: boolean,
): Record<string, unknown> {
  if (modelId === "gemini-3-flash-preview") {
    return fastMode
      ? { thinkingLevel: "minimal", includeThoughts: false }
      : { thinkingLevel: "medium", includeThoughts: true };
  }
  if (modelId === "gemini-3.1-pro-preview") {
    return fastMode
      ? { thinkingLevel: "low", includeThoughts: false }
      : { thinkingLevel: "high", includeThoughts: true };
  }
  if (modelId === "gemini-2.5-pro") {
    // Gemini 2.5 Pro requires thinkingBudget >= 128 per SDK spec
    return fastMode
      ? { thinkingBudget: 128, includeThoughts: false }
      : { thinkingBudget: 8192, includeThoughts: true };
  }
  // Gemini 2.5 Flash & Flash Lite support zero thinking delay when fastMode=true
  return fastMode
    ? { thinkingBudget: 0, includeThoughts: false }
    : { thinkingBudget: 4096, includeThoughts: true };
}

export function isValidOpenAiKey(key: string): boolean {
  return key.trim().startsWith("sk-");
}

export function isValidGeminiKey(key: string): boolean {
  const trimmed = key.trim();
  return trimmed.startsWith("AIza") || trimmed.startsWith("AQ.");
}

export function detectTokenProvider(token: string): AiProviderId | null {
  if (isValidOpenAiKey(token)) return "openai";
  if (isValidGeminiKey(token)) return "gemini";
  return null;
}

export interface CodingPreset {
  id: string;
  label: string;
  hint: string;
  instruction: string;
  starterPrompt: string;
}

export const CODING_PRESETS: readonly CodingPreset[] = [
  {
    id: "pair",
    label: "Pair Engineer",
    hint: "Direct, production-grade code with clear edge-case notes",
    instruction:
      "Act as a principal full-stack & AI systems pair programmer. Be direct, verify edge cases, and write clean, copy-ready production code.",
    starterPrompt: "",
  },
  {
    id: "debug",
    label: "Debug Trace",
    hint: "Find root cause from logs/code and give minimal patch",
    instruction:
      "Focus on root-cause analysis first: pinpoint the failing assumption or race condition, explain why it happens concisely, then provide the minimal safe patch.",
    starterPrompt:
      "Here is the error / unexpected behavior and the relevant function:\n\n```ts\n// paste code or stack trace here\n```",
  },
  {
    id: "refactor",
    label: "Clean Refactor",
    hint: "Extract helpers, eliminate duplication, keep behavior intact",
    instruction:
      "Refactor the supplied code cleanly: keep public contracts intact unless unsafe, remove duplicated logic, narrow types, and avoid unnecessary abstractions.",
    starterPrompt:
      "Refactor this for readability, type safety, and maintainability without changing behavior:\n\n```ts\n// paste code here\n```",
  },
  {
    id: "tests",
    label: "Write Tests",
    hint: "Boundary cases, happy paths & regression checks",
    instruction:
      "Write thorough unit or integration tests covering happy paths, invalid inputs, and boundary conditions using the user's stack conventions.",
    starterPrompt:
      "Write tests covering edge cases and failure paths for this module:\n\n```ts\n// paste code here\n```",
  },
  {
    id: "sql-api",
    label: "API / SQL Review",
    hint: "Indexing, transactions, concurrency locks & Zod validation",
    instruction:
      "Audit the pasted API handler, Redis logic, or SQL query for N+1 queries, race conditions, missing validation, injection risks, and latency bottlenecks.",
    starterPrompt:
      "Review this endpoint / query for concurrency bugs, latency, and security edge cases:\n\n```sql\n-- paste SQL or API code here\n```",
  },
] as const;

export function buildCodingSystemInstructions(
  presetId: string,
  pinnedContext?: string,
): string {
  const preset =
    CODING_PRESETS.find((p) => p.id === presetId) ?? CODING_PRESETS[0];

  const base = [
    "You are Pratik Sawant's private coding workbench assistant inside his personal workspace.",
    preset.instruction,
    "Response conventions:",
    "- Lead with the fix or direct answer; skip filler greetings.",
    "- Always use fenced markdown code blocks with explicit language tags (e.g. ```ts, ```tsx, ```sql, ```bash, ```kt, ```py) so code copies cleanly.",
    "- If pasted code is incomplete and an assumption is required, state that assumption in one short line.",
    "- Maintain conversation context accurately across turns so follow-up diffs stay consistent with earlier code.",
  ];

  const trimmedContext = (pinnedContext ?? "").trim();
  if (trimmedContext.length > 0) {
    base.push(
      "",
      "--- PINNED WORKSPACE / FILE CONTEXT (always keep in mind across turns) ---",
      trimmedContext,
      "--- END PINNED CONTEXT ---",
    );
  }

  return base.join("\n");
}
