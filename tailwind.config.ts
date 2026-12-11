import type { Config } from "tailwindcss";

const config: Config = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "var(--bg-sunk)",
        surface: "var(--bg-sunk)",
        elevated: "var(--bg-elev)",
        panel: "var(--bg-elev)",
        hairline: "var(--line)",
        "hairline-strong": "var(--line-2)",
        ink: "var(--text)",
        muted: "var(--text-2)",
        dim: "var(--text-3)",
        signal: "var(--accent-blue)",
        "signal-deep": "#1d4ed8",
        emerald: "var(--live)",
        "emerald-bright": "#3ccf65",
        amber: "#e5a041",
        terracotta: "var(--accent)",
      },
      fontFamily: {
        display: [
          "var(--font-hanken-grotesk)",
          "var(--font-plus-jakarta-sans)",
          "system-ui",
          "sans-serif",
        ],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
        sans: [
          "var(--font-hanken-grotesk)",
          "var(--font-plus-jakarta-sans)",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
        hand: ["Caveat", "cursive"],
      },
    },
  },
  plugins: [],
};

export default config;
