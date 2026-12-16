"use client";

import { Fragment, useRef, useState } from "react";
import { Check, ChevronRight, Copy, Terminal } from "lucide-react";
import { playTactileClick } from "@/lib/sound";

type ContentSegment =
  | { kind: "prose"; text: string }
  | { kind: "code"; lang: string; code: string; closed: boolean };

/**
 * Splits markdown content into alternating prose and fenced code blocks without raw HTML.
 * Unclosed trailing fences render live as a streaming code block until the closing delimiter arrives.
 */
function splitMarkdownSegments(raw: string): ContentSegment[] {
  const lines = raw.split(/\r?\n/);
  const segments: ContentSegment[] = [];

  let proseLines: string[] = [];
  let inCode = false;
  let codeLang = "";
  let codeLines: string[] = [];

  const flushProse = () => {
    if (proseLines.length > 0) {
      const joined = proseLines.join("\n").trim();
      if (joined) segments.push({ kind: "prose", text: joined });
      proseLines = [];
    }
  };

  for (const line of lines) {
    const fenceMatch = line.match(/^```([a-zA-Z0-9_+#.-]*)\s*$/);
    if (!inCode && fenceMatch) {
      flushProse();
      inCode = true;
      codeLang = fenceMatch[1] || "code";
      codeLines = [];
      continue;
    }

    if (inCode && line.trimEnd() === "```") {
      segments.push({
        kind: "code",
        lang: codeLang,
        code: codeLines.join("\n"),
        closed: true,
      });
      inCode = false;
      codeLang = "";
      codeLines = [];
      continue;
    }

    if (inCode) {
      codeLines.push(line);
    } else {
      proseLines.push(line);
    }
  }

  if (inCode) {
    segments.push({
      kind: "code",
      lang: codeLang,
      code: codeLines.join("\n"),
      closed: false,
    });
  } else {
    flushProse();
  }

  return segments;
}

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function renderInlineTokens(text: string): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  // Matches `code`, **bold**, or [label](https://url)
  const tokenRegex = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      nodes.push(
        <code
          key={`ic-${keyIdx++}`}
          className="rounded border border-[var(--line)] bg-[var(--bg-sunk)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--text)]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold text-[var(--text)]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("[")) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch && isSafeHttpUrl(linkMatch[2])) {
        nodes.push(
          <a
            key={`a-${keyIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-[var(--live)] underline-offset-4 transition-colors hover:text-[var(--live)]"
          >
            {linkMatch[1]}
          </a>,
        );
      } else {
        nodes.push(token);
      }
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

function ProseBlock({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2.5 text-[14px] leading-relaxed text-[var(--text-2)]">
      {blocks.map((block, idx) => {
        const lines = block.split("\n");
        const first = lines[0]?.trim() ?? "";

        if (/^#{1,3}\s+/.test(first) && lines.length === 1) {
          const clean = first.replace(/^#{1,3}\s+/, "");
          return (
            <h4
              key={idx}
              className="pt-1 font-display text-[15px] font-bold tracking-[-0.015em] text-[var(--text)]"
            >
              {renderInlineTokens(clean)}
            </h4>
          );
        }

        const isBulletList = lines.every((l) => /^\s*[-*]\s+/.test(l));
        if (isBulletList) {
          return (
            <ul key={idx} className="space-y-1.5 pl-4">
              {lines.map((l, li) => (
                <li key={li} className="list-disc marker:text-[var(--live)]">
                  {renderInlineTokens(l.replace(/^\s*[-*]\s+/, ""))}
                </li>
              ))}
            </ul>
          );
        }

        const isOrderedList = lines.every((l) => /^\s*\d+\.\s+/.test(l));
        if (isOrderedList) {
          return (
            <ol key={idx} className="space-y-1.5 pl-5">
              {lines.map((l, li) => (
                <li key={li} className="list-decimal marker:font-mono marker:text-[var(--text-3)]">
                  {renderInlineTokens(l.replace(/^\s*\d+\.\s+/, ""))}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p key={idx} className="whitespace-pre-wrap break-words">
            {lines.map((line, lineIdx) => (
              <Fragment key={lineIdx}>
                {lineIdx > 0 && <br />}
                {renderInlineTokens(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function CodeBlockCard({
  lang,
  code,
  closed,
  soundEnabled,
}: {
  lang: string;
  code: string;
  closed: boolean;
  soundEnabled: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = async () => {
    playTactileClick(soundEnabled, 820);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard denials in sandboxed previews
    }
  };

  const lineCount = code.length === 0 ? 0 : code.split("\n").length;

  return (
    <div className="my-3 overflow-hidden rounded-xl border border-[var(--line-2)] bg-[#141312] text-[#efebe4] shadow-sm">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.04] px-3.5 py-2">
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#a7a197]">
          <Terminal size={12} className="text-[#3ccf65]" />
          <span className="font-semibold uppercase tracking-wider text-[#efebe4]">
            {lang}
          </span>
          <span className="text-[#7e786e]">· {lineCount} lines</span>
          {!closed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#3ccf65]/15 px-2 py-0.5 text-[10px] text-[#3ccf65]">
              streaming
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[11px] font-medium text-[#efebe4] transition-colors hover:border-[#3ccf65]/60 hover:text-[#3ccf65] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ccf65]"
        >
          {copied ? <Check size={12} className="text-[#3ccf65]" /> : <Copy size={12} />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-3.5 font-mono text-[12.5px] leading-[1.6] text-[#f4f1ea]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function MessageRenderer({
  content,
  reasoning,
  isStreaming = false,
  soundEnabled,
}: {
  content: string;
  reasoning?: string;
  isStreaming?: boolean;
  soundEnabled: boolean;
}) {
  const segments = splitMarkdownSegments(content);

  return (
    <div className="min-w-0 space-y-2">
      {reasoning && reasoning.trim().length > 0 && (
        <details
          open={isStreaming && content.trim().length === 0}
          className="group rounded-xl border border-[var(--line)] bg-[var(--bg-sunk)] px-3 py-2 text-xs"
        >
          <summary className="flex cursor-pointer list-none items-center gap-1.5 font-mono text-[11px] font-medium text-[var(--text-3)] transition-colors hover:text-[var(--text)]">
            <ChevronRight
              size={12}
              className="transition-transform group-open:rotate-90"
            />
            <span>{isStreaming && content.trim().length === 0 ? "Thinking..." : "Reasoning trace"}</span>
          </summary>
          <p className="mt-2 whitespace-pre-wrap break-words font-mono text-[11.5px] leading-relaxed text-[var(--text-2)]">
            {reasoning}
          </p>
        </details>
      )}

      {segments.map((seg, i) =>
        seg.kind === "code" ? (
          <CodeBlockCard
            key={`code-${i}`}
            lang={seg.lang}
            code={seg.code}
            closed={seg.closed}
            soundEnabled={soundEnabled}
          />
        ) : (
          <ProseBlock key={`prose-${i}`} text={seg.text} />
        ),
      )}
    </div>
  );
}
