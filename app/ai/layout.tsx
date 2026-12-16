import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pratik Sawant — AI Coding Workbench",
  description:
    "Private OpenAI coding workbench on the portfolio-with-ai branch with persistent IndexedDB conversation context.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AiWorkbenchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
