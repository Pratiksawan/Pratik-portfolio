import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pratik Sawant — Résumé",
  description:
    "Full Stack & AI Systems Engineer with 4+ years of production experience across Node.js, TypeScript, Next.js, Kotlin, PostgreSQL, Redis, and deterministic Gemini/OpenAI workflows.",
};

export default function ResumeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
