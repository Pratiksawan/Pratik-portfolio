/**
 * Dev launcher for Next.js that waits until the dev server prints Ready and
 * answers an HTTP warmup GET before opening the default browser.
 */
import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isWindows = process.platform === "win32";
const isMac = process.platform === "darwin";

const extraArgs = process.argv.slice(2);
const requestedPort = resolveRequestedPort(extraArgs) || process.env.PORT || "3000";
let targetUrl = `http://localhost:${requestedPort}`;

console.log("🚀 Starting Next.js 15 dev server (browser opens once ready)...");

const nextBin = path.resolve(__dirname, "..", "node_modules", "next", "dist", "bin", "next");

// Launch Next.js dev server directly via Node executable
const nextDev = spawn(process.execPath, [nextBin, "dev", ...extraArgs], {
  stdio: ["inherit", "pipe", "pipe"],
  env: {
    ...process.env,
    FORCE_COLOR: process.stdout.isTTY ? "1" : process.env.FORCE_COLOR ?? "0",
  },
});

const shutdownAbort = new AbortController();
let browserOpened = false;
let launchTriggered = false;
const streamBuffers = {
  stdout: "",
  stderr: "",
};

function resolveRequestedPort(args) {
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if ((arg === "--port" || arg === "-p") && args[i + 1]) {
      return args[i + 1];
    }
    if (arg.startsWith("--port=")) {
      return arg.slice("--port=".length);
    }
    if (arg.startsWith("-p=")) {
      return arg.slice("-p=".length);
    }
  }
  return null;
}

function stripAnsi(text) {
  return text.replace(/\x1b\[[0-9;?]*[a-zA-Z]/g, "");
}

function openBrowser(url) {
  if (browserOpened || shutdownAbort.signal.aborted) return;
  browserOpened = true;

  if (process.env.NO_OPEN_BROWSER === "1") {
    console.log(`[dev] Server ready at ${url} (browser launch skipped via NO_OPEN_BROWSER=1)`);
    return;
  }

  console.log(`🌐 Launching default browser at ${url}...`);
  if (isWindows) {
    // Pass empty window title so cmd `start` never treats a URL with symbols/port as title
    spawn("cmd.exe", ["/c", "start", "", url], {
      detached: true,
      stdio: "ignore",
      windowsHide: true,
    }).unref();
  } else if (isMac) {
    spawn("open", [url], {
      detached: true,
      stdio: "ignore",
    }).unref();
  } else {
    spawn("xdg-open", [url], {
      detached: true,
      stdio: "ignore",
    }).unref();
  }
}

async function waitForHttpAndLaunch() {
  if (launchTriggered || shutdownAbort.signal.aborted) return;
  launchTriggered = true;

  const deadline = Date.now() + 90_000;
  while (!shutdownAbort.signal.aborted && Date.now() < deadline) {
    try {
      // Warm `/` first sequentially so Next.js finishes compiling Home
      const res = await fetch(`${targetUrl}/`, {
        method: "GET",
        signal: AbortSignal.any([shutdownAbort.signal, AbortSignal.timeout(45_000)]),
      });
      await res.arrayBuffer().catch(() => {});

      // Sequentially pre-compile `/resume` BEFORE opening the browser (zero race condition, instant click nav)
      try {
        const resumeRes = await fetch(`${targetUrl}/resume`, {
          method: "GET",
          signal: AbortSignal.any([shutdownAbort.signal, AbortSignal.timeout(30_000)]),
        });
        await resumeRes.arrayBuffer().catch(() => {});
      } catch {
        // Non-fatal; browser can still open cleanly
      }

      openBrowser(targetUrl);
      return;
    } catch {
      // Server still binding or compiling initial route; retry briefly
    }
    await new Promise((r) => setTimeout(r, 250));
  }
}

function inspectChunk(streamKey, chunk) {
  streamBuffers[streamKey] += stripAnsi(chunk.toString("utf8"));
  const lines = streamBuffers[streamKey].split(/\r?\n|\r/);
  streamBuffers[streamKey] = lines.pop() ?? "";

  for (const line of lines) {
    const localMatch = line.match(/-\s*Local:\s+(https?:\/\/\S+)/i);
    if (localMatch) {
      targetUrl = localMatch[1].replace(/\/$/, "");
    }
    if (!launchTriggered && /\bReady in\b/i.test(line)) {
      void waitForHttpAndLaunch();
    }
  }

  if (!launchTriggered && /\bReady in\b/i.test(streamBuffers[streamKey])) {
    void waitForHttpAndLaunch();
  }
}

nextDev.stdout?.on("data", (chunk) => {
  process.stdout.write(chunk);
  inspectChunk("stdout", chunk);
});

nextDev.stderr?.on("data", (chunk) => {
  process.stderr.write(chunk);
  inspectChunk("stderr", chunk);
});

function cleanup(signal) {
  shutdownAbort.abort();
  if (!nextDev.killed) {
    nextDev.kill(signal);
  }
}

nextDev.on("exit", (code) => {
  shutdownAbort.abort();
  process.exit(code ?? 0);
});

process.on("SIGINT", () => cleanup("SIGINT"));
process.on("SIGTERM", () => cleanup("SIGTERM"));
