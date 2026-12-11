export interface EnterpriseSystem {
  id: string;
  label: string;
  company: string;
  context: string;
  role: string;
  status: "In Production" | "Shipped" | "Resolved";
  headline: string;
  problem: string;
  architecture: string[];
  guardrailNote: string;
  outcomeMetric: string;
  codePreviewTitle: string;
  codePreview: string;
  stack: string[];
}

export const ENTERPRISE_SYSTEMS: EnterpriseSystem[] = [
  {
    id: "avanse",
    label: "Avanse · Sampark & AI",
    company: "Avanse Financial Services",
    context: "Fintech & NBFC Lending · SmartConnect Technologies",
    role: "Software Engineer",
    status: "In Production",
    headline: "Sampark CRM Orchestrator & Conversational Loan AI",
    problem:
      "Applicants asking education-loan, pending balance, and foreclosure questions over WhatsApp required real-time CRM validation without leaking session state across NBFC accounts.",
    architecture: [
      "Architected Sampark, a Node.js orchestration service integrated directly with Avanse Financial Services CRM.",
      "Built dynamic Meta WhatsApp Flows with Flow JSON screens, pre-filled customer fields, and deterministic field-level validation.",
      "Backed loan pre-qualification rules with Redis (<0.8ms evaluation) and strict fallback routing when upstream APIs stall.",
    ],
    guardrailNote:
      "Probabilistic AI intent is constrained inside strict Flow JSON & CRM schema gates before any loan status mutation.",
    outcomeMetric: "<0.8ms Redis Eval · Zero State Leaks",
    codePreviewTitle: "flows/loan-prequal.guard.ts",
    codePreview: `// Deterministic pre-check before conversational reply
const cached = await redis.get(\`avanse:lead:\${applicantId}\`);
if (cached) return validateFlowPayload(JSON.parse(cached));

const crmState = await samparkClient.verifyLoanEligibility(applicantId);
await redis.setEx(\`avanse:lead:\${applicantId}\`, 300, JSON.stringify(crmState));
return routeDeterministicFlow(crmState);`,
    stack: ["Node.js", "TypeScript", "Meta WhatsApp Flows", "Redis", "REST APIs", "CRM Sync"],
  },
  {
    id: "hafele",
    label: "Häfele · Global Mesh",
    company: "Häfele GmbH & Co KG",
    context: "Global Architectural Hardware · SmartConnect Technologies",
    role: "Production Owner",
    status: "In Production",
    headline: "24/7 Multi-Catalog Customer & Dealer Conversational Platform",
    problem:
      "Spikes in inbound WhatsApp webhook events and catalog lookups across regions risked dropped customer threads and API timeouts.",
    architecture: [
      "Took end-to-end production ownership of the Häfele GmbH chatbot platform across customer and dealer flows.",
      "Decoupled inbound webhook ingestion from heavy catalog processing via asynchronous job queues and exponential backoff retries.",
      "Eliminated blocking backend bottlenecks and enforced strict idempotency on upstream webhook replays.",
    ],
    guardrailNote:
      "Async queues + exponential backoff guarantee zero silent message drops even during partner CRM maintenance windows.",
    outcomeMetric: "99.98% Uptime · +40% Throughput",
    codePreviewTitle: "queues/webhook-consumer.ts",
    codePreview: `// Idempotent webhook worker with exponential retry guard
export async function processHafeleEvent(event: WebhookPayload) {
  const lockKey = \`wh:dedupe:\${event.messageId}\`;
  if (!(await redis.set(lockKey, "1", { NX: true, EX: 86400 }))) return;

  await catalogQueue.add("route-dealer-query", event, {
    attempts: 5,
    backoff: { type: "exponential", delay: 1500 },
  });
}`,
    stack: ["Node.js", "Express.js", "Redis", "Async Queues", "Webhooks", "Observability"],
  },
  {
    id: "lg",
    label: "LG · Concurrency Triage",
    company: "LG Electronics",
    context: "Enterprise Consumer Electronics · SmartConnect Technologies",
    role: "Critical Triage Lead",
    status: "Resolved",
    headline: "Live Production Deadlock Resolution & Data Integrity Patch",
    problem:
      "Concurrent customer support bursts triggered race conditions and data inconsistencies in production without room for breaking downstream schemas.",
    architecture: [
      "Diagnosed live production bottlenecks across API handlers and database queries under concurrent load.",
      "Applied atomic transaction locking and execution path optimization while keeping 100% backwards compatibility.",
      "Verified post-patch consistency across downstream client integrations with zero service downtime.",
    ],
    guardrailNote:
      "Fixed root concurrency deadlocks at the transaction boundary while preserving every live downstream API contract.",
    outcomeMetric: "Zero Regression · Concurrent Lock Integrity",
    codePreviewTitle: "db/atomic-sequence.sql",
    codePreview: `-- Serializable per-tenant lock prevents concurrent double numbering
BEGIN;
UPDATE tenant_counters
   SET last_seq = last_seq + 1
 WHERE tenant_id = $1
RETURNING last_seq;
COMMIT;`,
    stack: ["PostgreSQL", "SQL Server", "Node.js", "Concurrency Locks", "Root-Cause Triage"],
  },
  {
    id: "whatsapp-chatbot",
    label: "Meta Flow Engine",
    company: "WhatsApp Business Chatbot Platform",
    context: "Selected Systems Build · Conversational Automation",
    role: "Full Stack Engineer",
    status: "Shipped",
    headline: "Stateful Multi-Turn Bot with Dynamic Meta Flow JSON",
    problem:
      "Static text menus break quickly on complex forms; upstream API lag stalls multi-turn sessions mid-conversation.",
    architecture: [
      "Engineered dynamic interactive screens rendered natively inside WhatsApp using Meta Flow JSON schemas.",
      "Built stateful conversational branching persisted in MySQL + Redis session checkpoints.",
      "Added automated fallback paths and retry wrappers so transient upstream timeouts recover smoothly.",
    ],
    guardrailNote:
      "Every conversational state transition checks upstream schema integrity and falls back to guided deterministic flows.",
    outcomeMetric: "50%+ Reduction in Manual Support",
    codePreviewTitle: "flows/state-machine.ts",
    codePreview: `// Deterministic state fallback when upstream timeout occurs
try {
  return await withRetry(() => upstreamApi.fetchStep(session.id), 3);
} catch {
  return renderFallbackScreen(session.lastSafeCheckpoint);
}`,
    stack: ["Node.js", "Express.js", "Meta WhatsApp Cloud API", "Webhooks", "MySQL", "Redis"],
  },
  {
    id: "ecommerce",
    label: "MERN Inventory Lock",
    company: "E-Commerce Web Application",
    context: "Selected Systems Build · Transactional Marketplace",
    role: "Full Stack Engineer",
    status: "Shipped",
    headline: "Marketplace with Razorpay Webhooks & Atomic Stock Locking",
    problem:
      "Concurrent checkouts for limited stock items easily cause overselling without atomic database stock reservation and idempotent payment webhooks.",
    architecture: [
      "Built a full MERN marketplace with JWT + RBAC access controls and containerized Docker setup.",
      "Implemented transaction-based inventory locking during checkout + Razorpay payment webhook verification.",
      "Added Redis read caching for catalog queries to maintain fast storefront latency.",
    ],
    guardrailNote:
      "Verified payment signatures and atomic stock decrements eliminate race-condition overselling.",
    outcomeMetric: "Zero Overselling · Atomic Checkout",
    codePreviewTitle: "checkout/reserve-stock.ts",
    codePreview: `// Atomic stock reservation verified before Razorpay capture
const updated = await Product.findOneAndUpdate(
  { _id: itemId, stock: { $gte: qty } },
  { $inc: { stock: -qty } },
  { session, new: true }
);
if (!updated) throw new InsufficientStockError(itemId);`,
    stack: ["MongoDB", "Express.js", "React", "Node.js", "Redis", "Docker", "Razorpay"],
  },
];
