"use client";

const TECHNICAL_SKILLS = [
  {
    label: "AI / LLM:",
    value:
      "Google Gemini API, ChatGPT API, Conversational AI / NLU, prompt/context integration, AI fallback design, multilingual summarization",
  },
  {
    label: "AI-Integrated Systems:",
    value:
      "AI chatbots, intent recognition, multi-turn conversations, workflow automation, deterministic validation, retry/fallback paths",
  },
  {
    label: "Languages & Frameworks:",
    value: "TypeScript, JavaScript (ES6+), Node.js, Express.js, React.js, C#",
  },
  {
    label: "Java / Spring:",
    value: "Java, Spring Boot, Hibernate, JPA, Spring MVC, Spring Security, Maven",
  },
  {
    label: "Backend & Architecture:",
    value:
      "REST APIs, microservices, event/webhook-driven integrations, Meta WhatsApp Cloud API, WhatsApp Flows, multi-tenant SaaS, Clean Architecture, SOLID",
  },
  {
    label: "Data & Performance:",
    value:
      "PostgreSQL, MongoDB, SQL Server, MySQL, Redis, Prisma, Mongoose, caching, asynchronous job processing, transaction/concurrency controls",
  },
  {
    label: "Reliability & Security:",
    value:
      "Retries, validation, fallback recovery, RBAC, JWT/OAuth 2.0, data sanitization, tenant isolation, production debugging",
  },
  {
    label: "DevOps & Delivery:",
    value: "Docker, Git/GitHub/GitLab, CI/CD, Vercel, Render, Railway, Swagger/OpenAPI, DNS/SSL",
  },
  {
    label: "Testing:",
    value: "Jest, Mocha, Chai, unit testing, debugging, API testing",
  },
];

const SMARTCONNECT_BULLETS = [
  "Worked across AI services, REST APIs, CRM integrations, webhooks, Redis, asynchronous processing, and production microservices, bridging AI capabilities with conventional deterministic software systems.",
  "Diagnosed and resolved critical production failures across LG client systems, implementing backend and data-consistency improvements while maintaining compatibility with existing production infrastructure.",
  "Improved API response time and backend throughput by 40% across client microservices through Redis caching and asynchronous job processing, reducing latency and improving system scalability under concurrent workloads.",
  "Owned the Hafele GmbH chatbot platform in production, driving feature development, troubleshooting production failures, resolving backend bottlenecks, and maintaining system reliability.",
  "Built production WhatsApp automation using Meta WhatsApp Flows, Node.js webhooks, and dynamic Flow JSON, implementing field-level validation, customer-data prefill, and real-time form submission processing.",
  "Designed deterministic workflow controls around AI-driven interactions, using API validation, structured business workflows, fallback handling, and controlled routing rather than relying solely on probabilistic model responses.",
  "Engineered and productionized a conversational AI system for Avanse Financial Services, handling education-loan queries, pending loan balances, foreclosure processing, and applicant ticket routing through dynamic REST APIs.",
  "Architected and developed Sampark, a Node.js platform integrated with Avanse Financial Services CRM, enabling dynamic loan-verification workflows through API-driven orchestration and business-rule validation.",
  "Owned the end-to-end engineering lifecycle of production AI-enabled systems, covering architecture, backend implementation, API integration, deployment, production debugging, and ongoing reliability improvements.",
];

const PAGE2_EXPERIENCES = [
  {
    role: "Software Developer",
    period: "Apr 2023 - Jul 2023",
    companyLine: "Jain Info X, Belapur, India",
    bullets: [
      "Built responsive enterprise interfaces and integrated REST APIs for data-heavy business workflows.",
      "Developed Excel/PDF reporting export engines and asynchronous AJAX workflows for corporate users.",
    ],
  },
  {
    role: "Software Developer",
    period: "Dec 2021 - Mar 2023",
    companyLine: "Tech Sierra, Thane, India (Remote)",
    bullets: [
      "Built full-stack applications using React.js, Node.js, and Express.js, partnering with senior architects on enterprise systems.",
      "Integrated ChatGPT API and NLU pipelines for intent recognition and multi-turn customer conversations.",
      "Built Jest/Mocha test suites and resolved backend defects, achieving 99.5%+ test stability before client releases.",
      "Contributed to database schema design and API documentation.",
    ],
  },
];

const PROJECTS = [
  {
    title: "MotoDock - Multi-Tenant Auto Workshop ERP & AI SaaS",
    stack: "Node.js, TypeScript, React, Prisma, PostgreSQL/SQL Server, Gemini, Docker",
    bullets: [
      "Architected a multi-tenant B2B SaaS platform for workshop job cards, estimates, inventory, billing, and technician workflows.",
      "Integrated Google Gemini for automotive diagnostic reasoning, English/Hinglish complaint summarization, and predictive revenue analysis, with automated fallback resilience and in-memory caching.",
      "Built deterministic controls around critical workflows: tenant isolation, RBAC across five roles, transactional concurrency locks, retry wrappers, and business-invariant enforcement.",
      "Implemented collision-safe document numbering under concurrent traffic and terminal-state controls for completed job cards and invoice reconciliation.",
      "Configured automated database migrations and CI/CD deployment across Render/Railway with frontend deployment on Vercel.",
    ],
  },
  {
    title: "WhatsApp Business Chatbot Platform",
    stack: "Node.js, Express.js, Meta WhatsApp Cloud API, Webhooks, MySQL, Redis",
    bullets: [
      "Engineered an enterprise chatbot with dynamic interactive screens using Meta Flow JSON architecture.",
      "Implemented stateful conversational branching with automated fallback recovery and retry logic for upstream API timeouts.",
    ],
  },
  {
    title: "E-Commerce Web Application",
    stack: "MERN, Redis, Docker, Razorpay",
    bullets: [
      "Built a production-style marketplace with JWT/RBAC, payment webhooks, Redis caching, and transaction-based inventory locking to prevent overselling.",
    ],
  },
];

const KEY_STRENGTHS = [
  {
    lead: "Production ownership:",
    text: "architecture, implementation, deployment, debugging, and post-launch reliability.",
  },
  {
    lead: "AI reliability mindset:",
    text: "deterministic validation, retries, fallbacks, caching, and business-rule enforcement around LLM-powered components.",
  },
  {
    lead: "Systems tradeoffs:",
    text: "practical experience reducing latency/throughput costs through caching and asynchronous processing.",
  },
  {
    lead: "Enterprise integration:",
    text: "CRM, WhatsApp, REST APIs, webhooks, databases, authentication, and multi-tenant infrastructure.",
  },
  {
    lead: "AI automation impact:",
    text: "Generative AI integrations across commercial projects, with reported reduction of manual customer support and triage time by 50%+.",
  },
];

function SectionHeading({ title }: { title: string }) {
  return (
    <h3 className="border-b border-[#e5dfd3] pb-1 font-mono text-[9.2px] font-semibold uppercase tracking-[0.13em] text-[#8f1d21] print:border-[#d6cfc4] print:text-[#8f1d21]">
      {title}
    </h3>
  );
}

/**
 * Faithful 2-page A4 reproduction of Pratik's updated resume styled to match the
 * portfolio's warm ivory ground, crimson-champagne accents, and Hanken/Jakarta/Mono type scale.
 */
export default function ResumeA4Sheet({
  variant = "full",
}: {
  variant?: "miniature" | "full";
}) {
  const isMini = variant === "miniature";

  const pageClass = isMini
    ? "w-[794px] h-[1123px] overflow-hidden bg-[#fffdf9] px-[56px] py-[42px] font-sans text-[#26231e] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
    : "w-full max-w-[740px] bg-[#fffdf9] px-5 py-6 font-sans text-[#26231e] shadow-[0_30px_70px_rgba(0,0,0,0.48)] sm:min-h-[1046px] sm:px-[48px] sm:py-[40px] print:min-h-0 print:max-w-none print:bg-white print:p-0 print:shadow-none";

  return (
    <div className={isMini ? "contents" : "flex w-full flex-col items-center gap-6 print:block print:gap-0"}>
      {/* PAGE 1 */}
      <article className={`${pageClass} print:break-after-page`}>
        {/* Refined Dark-Crimson Header Banner matching Portfolio Palette */}
        <header
          className={
            isMini
              ? "flex items-center justify-between gap-4 rounded-[10px] bg-[linear-gradient(125deg,#2a0507_0%,#5c0c10_62%,#42080a_100%)] px-6 py-3.5 text-[#f7f3ec]"
              : "flex flex-col-reverse items-start justify-between gap-4 rounded-[10px] bg-[linear-gradient(125deg,#2a0507_0%,#5c0c10_62%,#42080a_100%)] px-5 py-3.5 text-[#f7f3ec] sm:flex-row sm:items-center sm:px-6 sm:py-3.5 print:flex-row print:items-center print:px-5 print:py-3"
          }
        >
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[8px] font-medium uppercase tracking-[0.16em] text-[#e5c49b]">
              Software Developer · AI &amp; Full Stack Engineer · 4+ Years
            </p>
            <h2 className="mt-1 font-display text-[19px] font-bold leading-none tracking-[-0.025em] text-[#fffdf9] sm:text-[20px]">
              Pratik Sawant
            </h2>
            <p className="mt-1 text-[10px] font-medium text-[#f1e7dc]">
              AI / Full Stack Engineer · LLM Integrations · Node.js / TypeScript · 4+ Years
            </p>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[8.4px] text-[#e5c49b]/90">
              <span>Navi Mumbai, India</span>
              <span aria-hidden="true">·</span>
              <span>+91 7039603576</span>
              <span aria-hidden="true">·</span>
              <a
                href="mailto:pratiksawant542@gmail.com"
                className="underline decoration-[#e5c49b]/35 underline-offset-2 hover:text-white"
              >
                pratiksawant542@gmail.com
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://www.linkedin.com/in/pratik-sawant-b82782214"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[#e5c49b]/35 underline-offset-2 hover:text-white"
              >
                linkedin.com/in/pratik-sawant-b82782214
              </a>
            </p>
          </div>

          <div
            className={
              isMini
                ? "size-[62px] shrink-0 overflow-hidden rounded-[8px] border border-[#f5dbb6]/25 bg-[#1b0304] shadow-md"
                : "size-[56px] shrink-0 overflow-hidden rounded-[8px] border border-[#f5dbb6]/25 bg-[#1b0304] shadow-md sm:size-[62px]"
            }
          >
            <img
              src="/pratik-poster.jpg"
              alt="Pratik Sawant — Software Developer"
              className="h-full w-full object-cover object-top"
            />
          </div>
        </header>

        {/* PROFESSIONAL SUMMARY */}
        <section className="mt-4">
          <SectionHeading title="Professional Summary" />
          <p className="mt-1.5 text-pretty text-[9.2px] leading-[1.5] text-[#3a3630]">
            Full Stack / AI Engineer with 4+ years of software engineering experience building and
            operating production web systems, microservices, SaaS platforms, conversational AI, and
            enterprise automations. Hands-on experience integrating Google Gemini and ChatGPT APIs
            into commercial systems, designing deterministic validation and fallback paths around
            probabilistic AI, and owning systems from architecture and API integration through
            deployment, testing, debugging, and production support. Strong TypeScript/Node.js
            foundation with practical experience in Redis caching, asynchronous processing, webhooks,
            CI/CD, observability-oriented debugging, authentication, data isolation, and concurrency
            controls.
          </p>
        </section>

        {/* TECHNICAL SKILLS */}
        <section className="mt-4">
          <SectionHeading title="Technical Skills" />
          <div className="mt-1.5 space-y-1 text-[9.1px] leading-[1.42]">
            {TECHNICAL_SKILLS.map((row) => (
              <div
                key={row.label}
                className={
                  isMini
                    ? "grid grid-cols-[148px_1fr] gap-3"
                    : "grid grid-cols-1 gap-0.5 sm:grid-cols-[148px_1fr] sm:gap-3 print:grid-cols-[148px_1fr]"
                }
              >
                <span className="font-semibold text-[#1a1814]">{row.label}</span>
                <span className="text-[#3a3630]">{row.value}</span>
              </div>
            ))}
          </div>
        </section>

        {/* PROFESSIONAL EXPERIENCE (Page 1: SmartConnect Technologies) */}
        <section className="mt-4">
          <SectionHeading title="Professional Experience" />
          <div className="mt-1.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-[9.8px] font-semibold tracking-[-0.01em] text-[#1a1814]">
                Software Engineer{" "}
                <span className="font-normal text-[#56524a]">
                  · SmartConnect Technologies, Thane, India
                </span>
              </p>
              <span className="num font-mono text-[8.5px] font-medium text-[#6d685e]">
                Nov 2023 – May 2026
              </span>
            </div>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[9.1px] leading-[1.45] text-[#3a3630] marker:text-[#8f1d21]/75">
              {SMARTCONNECT_BULLETS.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        </section>
      </article>

      {/* PAGE 2 (Shown in Full Reader Modal & Print Output) */}
      {!isMini && (
        <article className={pageClass}>
          {/* Continued Experience: Jain Info X & Tech Sierra */}
          <div className="space-y-3">
            {PAGE2_EXPERIENCES.map((exp) => (
              <div key={exp.companyLine}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-[9.8px] font-semibold tracking-[-0.01em] text-[#1a1814]">
                    {exp.role}{" "}
                    <span className="font-normal text-[#56524a]">· {exp.companyLine}</span>
                  </p>
                  <span className="num font-mono text-[8.5px] font-medium text-[#6d685e]">
                    {exp.period}
                  </span>
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-[9.1px] leading-[1.45] text-[#3a3630] marker:text-[#8f1d21]/75">
                  {exp.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* PROJECTS */}
          <section className="mt-4">
            <SectionHeading title="Projects" />
            <div className="mt-2 space-y-2.5">
              {PROJECTS.map((proj) => (
                <div key={proj.title}>
                  <p className="font-display text-[9.8px] font-semibold tracking-[-0.01em] text-[#1a1814]">
                    {proj.title}
                  </p>
                  <p className="mt-0.5 font-mono text-[8.3px] font-medium text-[#8f1d21]">
                    {proj.stack}
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-[9.1px] leading-[1.44] text-[#3a3630] marker:text-[#8f1d21]/75">
                    {proj.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* EDUCATION */}
          <section className="mt-4">
            <SectionHeading title="Education" />
            <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-display text-[9.6px] font-semibold text-[#1a1814]">
                Bachelor of Science, Computer Science{" "}
                <span className="font-normal text-[#56524a]">
                  · MGM College of Computer Science &amp; Information Technology, Kalamboli
                </span>
              </p>
              <span className="num font-mono text-[8.5px] font-medium text-[#6d685e]">
                Graduated July 2021
              </span>
            </div>
          </section>

          {/* KEY STRENGTHS */}
          <section className="mt-4">
            <SectionHeading title="Key Strengths" />
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[9.1px] leading-[1.45] text-[#3a3630] marker:text-[#8f1d21]/75">
              {KEY_STRENGTHS.map((item) => (
                <li key={item.lead}>
                  <strong className="font-semibold text-[#1a1814]">{item.lead}</strong> {item.text}
                </li>
              ))}
            </ul>
          </section>
        </article>
      )}
    </div>
  );
}
