import type { Metadata, Viewport } from "next";
import "@fontsource/hanken-grotesk/latin-400.css";
import "@fontsource/hanken-grotesk/latin-500.css";
import "@fontsource/hanken-grotesk/latin-600.css";
import "@fontsource/hanken-grotesk/latin-700.css";
import "@fontsource/hanken-grotesk/latin-800.css";
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-500.css";
import "@fontsource/jetbrains-mono/latin-600.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "@fontsource/caveat/latin-400.css";
import "@fontsource/caveat/latin-600.css";
import "./globals.css";
import { SiteProvider } from "@/components/SiteContext";

export const metadata: Metadata = {
  title: "Pratik Sawant — AI & Full Stack Engineer",
  description:
    "AI & Full Stack Engineer with 4+ years shipping MotoDock (motodock.in), ApnaSplit (apnasplit.com), and high-concurrency enterprise AI systems across Node.js, TypeScript, Kotlin, PostgreSQL, Redis, and Gemini.",
  keywords: [
    "Pratik Sawant",
    "AI Systems Engineer",
    "Full Stack Engineer",
    "Node.js",
    "TypeScript",
    "Next.js",
    "Kotlin Jetpack Compose",
    "Google Gemini API",
    "MotoDock",
    "ApnaSplit",
  ],
  authors: [{ name: "Pratik Sawant", url: "https://github.com/Pratiksawan" }],
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#11100f" },
    { media: "(prefers-color-scheme: light)", color: "#f4f1ea" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = localStorage.getItem('ps-theme');
                  if (saved === 'light' || saved === 'dark') {
                    document.documentElement.setAttribute('data-theme', saved);
                  }
                  if ('serviceWorker' in navigator) {
                    navigator.serviceWorker.getRegistrations().then(function(regs) {
                      for (var r of regs) r.unregister();
                    });
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="antialiased min-h-dvh bg-[var(--bg)] text-[var(--text)] selection:bg-[#3ccf65] selection:text-[#11100f]"
      >
        <noscript>
          <style>{`.reveal { opacity: 1 !important; transform: none !important; }`}</style>
        </noscript>
        <SiteProvider>{children}</SiteProvider>
      </body>
    </html>
  );
}
