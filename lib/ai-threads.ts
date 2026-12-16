import type { UIMessage } from "ai";

export interface AiChatThread {
  id: string;
  title: string;
  model: string;
  preset: string;
  pinnedContext: string;
  messages: UIMessage[];
  createdAt: number;
  updatedAt: number;
}

const DB_NAME = "ps-ai-workbench";
const DB_VERSION = 1;
const STORE_NAME = "threads";
const LS_FALLBACK_KEY = "ps_ai_threads_v1";

function sortThreadsDesc(list: AiChatThread[]): AiChatThread[] {
  return [...list].sort((a, b) => b.updatedAt - a.updatedAt);
}

export function createThreadId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `t_${crypto.randomUUID()}`;
  }
  return `t_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createEmptyThread(
  model: string,
  preset: string,
  pinnedContext = "",
): AiChatThread {
  const now = Date.now();
  return {
    id: createThreadId(),
    title: "New coding session",
    model,
    preset,
    pinnedContext,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function extractMessageText(message: UIMessage): string {
  if (!Array.isArray(message.parts)) return "";
  return message.parts
    .filter((p): p is Extract<typeof p, { type: "text" }> => p.type === "text")
    .map((p) => p.text)
    .join("");
}

export function extractReasoningText(message: UIMessage): string {
  if (!Array.isArray(message.parts)) return "";
  return message.parts
    .filter(
      (p): p is Extract<typeof p, { type: "reasoning" }> =>
        p.type === "reasoning",
    )
    .map((p) => p.text)
    .join("\n");
}

export function deriveThreadTitle(messages: UIMessage[]): string {
  const firstUser = messages.find((m) => m.role === "user");
  if (!firstUser) return "New coding session";
  const raw = extractMessageText(firstUser)
    .replace(/```[\s\S]*?```/g, "[code]")
    .replace(/\s+/g, " ")
    .trim();
  if (!raw) return "Pasted code snippet";
  return raw.length > 48 ? `${raw.slice(0, 45).trimEnd()}...` : raw;
}

function readLocalFallback(): AiChatThread[] {
  try {
    const raw = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? sortThreadsDesc(parsed.filter(isValidThreadRecord))
      : [];
  } catch {
    return [];
  }
}

function writeLocalFallback(threads: AiChatThread[]): void {
  try {
    window.localStorage.setItem(
      LS_FALLBACK_KEY,
      JSON.stringify(sortThreadsDesc(threads).slice(0, 80)),
    );
  } catch {
    // Ignore storage quota issues when persisting fallback snapshot
  }
}

function openWorkbenchDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !("indexedDB" in window)) {
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        store.createIndex("updatedAt", "updatedAt", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("Failed to open IndexedDB"));
  });
}

export async function loadAllThreads(): Promise<AiChatThread[]> {
  if (typeof window === "undefined") return [];
  try {
    const db = await openWorkbenchDb();
    return await new Promise<AiChatThread[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const result = Array.isArray(req.result)
          ? (req.result as unknown[]).filter(isValidThreadRecord)
          : [];
        db.close();
        if (result.length === 0) {
          resolve(readLocalFallback());
          return;
        }
        resolve(sortThreadsDesc(result));
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return readLocalFallback();
  }
}

export async function saveThread(thread: AiChatThread): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await openWorkbenchDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      const store = tx.objectStore(STORE_NAME);
      store.put(thread);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    const current = readLocalFallback().filter((t) => t.id !== thread.id);
    writeLocalFallback([thread, ...current]);
    return;
  }

  // Keep lightweight mirror in localStorage as extra resilience
  const existing = readLocalFallback().filter((t) => t.id !== thread.id);
  writeLocalFallback([thread, ...existing]);
}

export async function deleteThreadById(id: string): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const db = await openWorkbenchDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Continue to localStorage cleanup below
  }
  const existing = readLocalFallback().filter((t) => t.id !== id);
  writeLocalFallback(existing);
}

export function isValidThreadRecord(item: unknown): item is AiChatThread {
  if (!item || typeof item !== "object") return false;
  const record = item as Partial<AiChatThread>;
  return (
    typeof record.id === "string" &&
    record.id.length > 0 &&
    typeof record.title === "string" &&
    typeof record.model === "string" &&
    Array.isArray(record.messages) &&
    typeof record.createdAt === "number" &&
    typeof record.updatedAt === "number"
  );
}

export function exportThreadsPayload(threads: AiChatThread[]): string {
  return JSON.stringify(
    {
      version: 1,
      branch: "portfolio-with-ai",
      exportedAt: new Date().toISOString(),
      threads,
    },
    null,
    2,
  );
}

export function parseImportedThreads(rawJson: string): AiChatThread[] {
  const parsed = JSON.parse(rawJson) as unknown;
  const candidateList = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === "object" &&
        "threads" in parsed &&
        Array.isArray((parsed as { threads?: unknown }).threads)
      ? (parsed as { threads: unknown[] }).threads
      : null;

  if (!candidateList) {
    throw new Error("Expected a JSON array or { threads: [...] } export file.");
  }

  const valid = candidateList
    .filter(isValidThreadRecord)
    .map((t) => ({
      ...t,
      preset: typeof t.preset === "string" ? t.preset : "pair",
      pinnedContext: typeof t.pinnedContext === "string" ? t.pinnedContext : "",
    }));

  if (valid.length === 0) {
    throw new Error("No valid AI chat sessions found inside imported JSON.");
  }

  return sortThreadsDesc(valid);
}
