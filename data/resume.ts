export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  location: string;
  badge?: string;
  summary: string;
  points: string[];
}

export interface MetricItem {
  id: string;
  label: string;
  value: string;
  description: string;
}

export interface CompetencyGroup {
  id: string;
  domain: string;
  title: string;
  skills: string[];
  linkedSystemIds: string[];
  tagline: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  stack: string;
  url?: string;
  points: string[];
}

export interface KeyStrength {
  title: string;
  description: string;
}

export const RESUME_DATA = {
  name: "Pratik Sawant",
  title: "AI / Full Stack Engineer",
  subtitle: "LLM Integrations | Node.js / TypeScript | 4+ Years",
  email: "pratiksawant542@gmail.com",
  phone: "+91 7039603576",
  location: "Navi Mumbai, India",
  github: "https://github.com/Pratiksawan",
  linkedin: "https://www.linkedin.com/in/pratik-sawant-b82782214",
  whatsapp: "https://wa.me/917039603576",
  resumePdf: "/Pratik_Sawant_Resume.pdf",
  avatar: "/avatar.jpg",

  summary:
    "Full Stack / AI Engineer with 4+ years of software engineering experience building and operating production web systems, microservices, SaaS platforms, conversational AI, and enterprise automations. Hands-on experience integrating Google Gemini and ChatGPT APIs into commercial systems, designing deterministic validation and fallback paths around probabilistic AI, and owning systems from architecture and API integration through deployment, testing, debugging, and production support. Strong TypeScript/Node.js foundation with practical experience in Redis caching, asynchronous processing, webhooks, CI/CD, observability-oriented debugging, authentication, data isolation, and concurrency controls.",

  metrics: [
    {
      id: "01",
      label: "PRODUCTION EXPERIENCE",
      value: "4+ Yrs",
      description: "Production systems, AI & SaaS",
    },
    {
      id: "02",
      label: "THROUGHPUT GAIN",
      value: "+40%",
      description: "Redis caching & async worker queues",
    },
    {
      id: "03",
      label: "PLATFORM UPTIME",
      value: "99.98%",
      description: "Häfele global chatbot mesh",
    },
    {
      id: "04",
      label: "CACHE LATENCY",
      value: "<0.8ms",
      description: "Redis pre-qualification evaluation",
    },
  ] as MetricItem[],

  experiences: [
    {
      company: "SmartConnect Technologies",
      role: "Software Engineer",
      period: "Nov 2023 – Present",
      location: "Thane, India",
      badge: "ACTIVE CHAPTER",
      summary:
        "Leading AI integrations, conversational workflows, and high-concurrency Node.js backends for Avanse Financial Services, Häfele GmbH, and LG Electronics.",
      points: [
        "Worked across AI services, REST APIs, CRM integrations, webhooks, Redis, asynchronous processing, and production microservices, bridging AI capabilities with conventional deterministic software systems.",
        "Diagnosed and resolved critical production failures across LG client systems, implementing backend and data-consistency improvements while maintaining compatibility with existing production infrastructure.",
        "Improved API response time and backend throughput by 40% across client microservices through Redis caching and asynchronous job processing, reducing latency and improving system scalability under concurrent workloads.",
        "Owned the Hafele GmbH chatbot platform in production, driving feature development, troubleshooting production failures, resolving backend bottlenecks, and maintaining system reliability.",
        "Built production WhatsApp automation using Meta WhatsApp Flows, Node.js webhooks, and dynamic Flow JSON, implementing field-level validation, customer-data prefill, and real-time form submission processing.",
        "Designed deterministic workflow controls around AI-driven interactions, using API validation, structured business workflows, fallback handling, and controlled routing rather than relying solely on probabilistic model responses.",
        "Engineered and productionized a conversational AI system for Avanse Financial Services, handling education-loan queries, pending loan balances, foreclosure processing, and applicant ticket routing through dynamic REST APIs.",
        "Architected and developed Sampark, a Node.js platform integrated with Avanse Financial Services CRM, enabling dynamic loan-verification workflows through API-driven orchestration and business-rule validation.",
        "Owned the end-to-end engineering lifecycle of production AI-enabled systems, covering architecture, backend implementation, API integration, deployment, production debugging, and ongoing reliability improvements.",
      ],
    },
    {
      company: "Jain Info X",
      role: "Software Developer",
      period: "Apr 2023 – Jul 2023",
      location: "Belapur, India",
      summary:
        "Built data-heavy enterprise interfaces and asynchronous Excel/PDF export engines with zero main-thread blocking.",
      points: [
        "Built responsive enterprise interfaces and integrated REST APIs for data-heavy business workflows.",
        "Developed Excel/PDF reporting export engines and asynchronous AJAX workflows for corporate users.",
      ],
    },
    {
      company: "Tech Sierra",
      role: "Software Developer",
      period: "Dec 2021 – Mar 2023",
      location: "Thane, India (Remote)",
      summary:
        "Engineered React/Node.js applications, ChatGPT & NLU pipelines, and automated Jest/Mocha suites maintaining 99.5%+ stability.",
      points: [
        "Built full-stack applications using React.js, Node.js, and Express.js, partnering with senior architects on enterprise systems.",
        "Integrated ChatGPT API and NLU pipelines for intent recognition and multi-turn customer conversations.",
        "Built Jest/Mocha test suites and resolved backend defects, achieving 99.5%+ test stability before client releases.",
        "Contributed to database schema design and API documentation.",
      ],
    },
  ] as ExperienceItem[],

  projects: [
    {
      id: "motodock",
      title: "MotoDock – Multi-Tenant Auto Workshop ERP & AI SaaS",
      subtitle: "Live AI-Powered Workshop & Garage Operating System",
      stack:
        "Node.js, TypeScript, React, Prisma, PostgreSQL/SQL Server, Gemini, Docker",
      url: "https://motodock.in/",
      points: [
        "Architected a multi-tenant B2B SaaS platform for workshop job cards, estimates, inventory, billing, GST PDF + dynamic UPI QR collection, and technician workflows.",
        "Integrated Google Gemini for automotive diagnostic reasoning, English/Hinglish complaint summarization, and predictive revenue analysis, with automated fallback resilience and in-memory caching.",
        "Built deterministic controls around critical workflows: tenant isolation, RBAC across five roles, transactional concurrency locks, retry wrappers, and business-invariant enforcement.",
        "Implemented collision-safe document numbering under concurrent traffic and terminal-state controls for completed job cards and invoice reconciliation.",
        "Configured automated database migrations and CI/CD deployment across Render/Railway with frontend deployment on Vercel.",
      ],
    },
    {
      id: "apnasplit",
      title: "ApnaSplit – Cross-Platform Group Trip Expense Tracker",
      subtitle: "Native Android Organiser App + Zero-Install Browser Guest Portal",
      stack:
        "Kotlin 2.2 (Jetpack Compose, Room SQLite 2.7), React 18, TypeScript 5.6, Vite 5.4, Tailwind v4, Firebase Cloud Functions v2 (Node.js 22), Firestore, Vercel",
      url: "https://www.apnasplit.com/",
      points: [
        "Built a cross-platform trip splitting platform where organisers manage trips offline-first on native Android (Kotlin, Jetpack Compose, Material 3, Room SQLite) while friends join directly from any phone browser without installing an app.",
        "Engineered real-time synchronization via Google Cloud Firestore onSnapshot listeners, Firebase Cloud Functions v2 (asia-south1), and custom security rules.",
        "Implemented dual authentication combining Firebase Anonymous auth with organiser-gated approval for browser guests and email OTP verification powered by Resend on Android.",
        "Developed dynamic UPI settlement QR generation (ZXing on Android / qrcode.react on web) alongside Vitest, Playwright E2E, Robolectric, and Firestore Rules test suites.",
      ],
    },
    {
      id: "whatsapp-chatbot",
      title: "WhatsApp Business Chatbot Platform",
      subtitle: "Dynamic Meta Flows & Stateful Recovery",
      stack:
        "Node.js, Express.js, Meta WhatsApp Cloud API, Webhooks, MySQL, Redis",
      points: [
        "Engineered an enterprise chatbot with dynamic interactive screens using Meta Flow JSON architecture.",
        "Implemented stateful conversational branching with automated fallback recovery and retry logic for upstream API timeouts.",
      ],
    },
    {
      id: "ecommerce",
      title: "E-Commerce Web Application",
      subtitle: "High-Concurrency Marketplace with Transaction Locks",
      stack: "MERN, Redis, Docker, Razorpay",
      points: [
        "Built a production-style marketplace with JWT/RBAC, payment webhooks, Redis caching, and transaction-based inventory locking to prevent overselling.",
      ],
    },
  ] as ProjectItem[],

  strengths: [
    {
      title: "Production ownership",
      description:
        "Architecture → implementation → deployment → debugging → post-launch reliability.",
    },
    {
      title: "AI reliability mindset",
      description:
        "Deterministic validation, retries, fallbacks, caching, and business-rule enforcement around LLM-powered components.",
    },
    {
      title: "Systems tradeoffs",
      description:
        "Practical experience reducing latency/throughput costs through caching and asynchronous processing.",
    },
    {
      title: "Enterprise integration",
      description:
        "CRM, WhatsApp, REST APIs, webhooks, databases, authentication, and multi-tenant infrastructure.",
    },
    {
      title: "AI automation impact",
      description:
        "Generative AI integrations across commercial projects, with reported reduction of manual customer support and triage time by 50%+.",
    },
  ] as KeyStrength[],

  competencies: [
    {
      id: "01",
      domain: "AI / LLM & REASONING",
      title: "AI & LLM Engineering",
      skills: [
        "Google Gemini API",
        "ChatGPT API",
        "Conversational AI / NLU",
        "Prompt / Context Integration",
        "AI Fallback Design",
        "Multilingual Summarization",
      ],
      linkedSystemIds: ["motodock", "avanse", "hafele", "whatsapp-chatbot"],
      tagline: "PROBABILISTIC AI BOUNDED BY CODE",
    },
    {
      id: "02",
      domain: "LANGUAGES & PLATFORMS",
      title: "Languages & UI Frameworks",
      skills: [
        "TypeScript",
        "JavaScript (ES6+)",
        "Node.js",
        "Kotlin (Jetpack Compose)",
        "React / Next.js 15",
        "Tailwind CSS",
        "C#",
      ],
      linkedSystemIds: ["apnasplit", "motodock", "avanse", "ecommerce"],
      tagline: "WEB, MOBILE & SERVERLESS",
    },
    {
      id: "03",
      domain: "BACKEND & ARCHITECTURE",
      title: "Backend & Concurrency",
      skills: [
        "Node.js & Express.js",
        "Firebase Cloud Functions v2",
        "REST APIs & Microservices",
        "Event / Webhook Integrations",
        "Multi-Tenant SaaS",
        "Clean Architecture & SOLID",
      ],
      linkedSystemIds: ["motodock", "apnasplit", "avanse", "hafele", "lg"],
      tagline: "HIGH-THROUGHPUT EVENT DRIVEN",
    },
    {
      id: "04",
      domain: "DATA & PERSISTENCE",
      title: "Data & Performance",
      skills: [
        "PostgreSQL",
        "Cloud Firestore",
        "SQL Server & Room SQLite",
        "MongoDB & Mongoose",
        "Redis Caching & Locks",
        "Prisma ORM",
        "Async Job Processing",
      ],
      linkedSystemIds: ["motodock", "apnasplit", "lg", "ecommerce"],
      tagline: "ACID GUARANTEES & ZERO LOSS",
    },
    {
      id: "05",
      domain: "SECURITY & RELIABILITY",
      title: "Reliability & Security",
      skills: [
        "Retries & Fallback Recovery",
        "RBAC Authorization",
        "JWT / OAuth 2.0 & Firebase Auth",
        "Tenant & Guest Isolation",
        "Data Sanitization",
        "Production Debugging",
      ],
      linkedSystemIds: ["motodock", "apnasplit", "avanse", "hafele", "lg"],
      tagline: "ENTERPRISE FAULT ISOLATION",
    },
    {
      id: "06",
      domain: "DEVOPS & TESTING",
      title: "DevOps, Delivery & Testing",
      skills: [
        "Docker & Containerization",
        "GitHub / GitLab CI/CD",
        "Vercel, Render & Railway",
        "Playwright & Vitest",
        "Jest, Mocha & Chai",
        "Swagger / OpenAPI / DNS",
      ],
      linkedSystemIds: ["motodock", "apnasplit", "ecommerce"],
      tagline: "REPRODUCIBLE & VERIFIED",
    },
  ] as CompetencyGroup[],

  education: {
    degree: "Bachelor of Science – Computer Science",
    institution:
      "MGM College of Computer Science & Information Technology, Kalamboli",
    graduation: "Graduated July 2021",
  },
};
