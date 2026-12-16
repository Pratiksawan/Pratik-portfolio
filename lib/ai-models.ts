export interface AiModelOption {
  id: string;
  label: string;
  badge: string;
  summary: string;
  reasoning?: boolean;
}

export const AI_MODELS: readonly AiModelOption[] = [
  {
    id: "gpt-5-mini",
    label: "GPT-5 Mini",
    badge: "Default",
    summary: "Fast, sharp daily coding & refactoring at low token cost",
  },
  {
    id: "gpt-5.4-mini",
    label: "GPT-5.4 Mini",
    badge: "Fast · New",
    summary: "Quick structured TypeScript/React edits & bug fixes",
  },
  {
    id: "gpt-5.4",
    label: "GPT-5.4",
    badge: "Flagship",
    summary: "Deep architecture, multi-file fixes & tricky debugging",
  },
  {
    id: "gpt-5.3-codex",
    label: "GPT-5.3 Codex",
    badge: "Codex",
    summary: "Dedicated software-engineering & patch generation",
  },
  {
    id: "gpt-5-codex",
    label: "GPT-5 Codex",
    badge: "Codex",
    summary: "End-to-end backend, API & test suite generation",
  },
  {
    id: "o4-mini",
    label: "o4-mini",
    badge: "Reasoning",
    summary: "Step-by-step reasoning for algorithms & race conditions",
    reasoning: true,
  },
  {
    id: "gpt-4.1-mini",
    label: "GPT-4.1 Mini",
    badge: "Low Latency",
    summary: "Snappy small edits, regexes & syntax conversions",
  },
  {
    id: "gpt-4.1",
    label: "GPT-4.1",
    badge: "Long Context",
    summary: "Large pasted modules & multi-file context synthesis",
  },
] as const;

export const DEFAULT_AI_MODEL_ID = "gpt-5-mini";

export const ALLOWED_AI_MODEL_IDS = new Set(AI_MODELS.map((m) => m.id));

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
    "You are Pratik Sawant's private coding workbench assistant running on his portfolio-with-ai branch.",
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
