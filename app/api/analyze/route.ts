import { NextResponse } from "next/server";
import { AnalysisError, callJson, hasApiKey, type ChatMessage } from "@/lib/groq";
import { logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";
export const maxDuration = 60;

const REPORT_SCHEMA = {
  type: "object",
  properties: {
    riskLevel: { type: "string", enum: ["Low", "Medium", "High"] },
    summary: { type: "string" },
    keyRisks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          detail: { type: "string" },
          framework: {
            type: "string",
            enum: ["GDPR", "EU AI Act", "DPDP Act", "General"],
          },
        },
        required: ["title", "detail", "framework"],
        additionalProperties: false,
      },
    },
    complianceGaps: {
      type: "array",
      items: {
        type: "object",
        properties: {
          framework: { type: "string", enum: ["GDPR", "EU AI Act", "DPDP Act"] },
          title: { type: "string" },
          detail: { type: "string" },
        },
        required: ["framework", "title", "detail"],
        additionalProperties: false,
      },
    },
    recommendedActions: { type: "array", items: { type: "string" } },
    suggestedClauses: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, text: { type: "string" } },
        required: ["title", "text"],
        additionalProperties: false,
      },
    },
  },
  required: [
    "riskLevel",
    "summary",
    "keyRisks",
    "complianceGaps",
    "recommendedActions",
    "suggestedClauses",
  ],
  additionalProperties: false,
} as const;

const SPECIALIST_SCHEMA = {
  type: "object",
  properties: {
    framework: { type: "string", enum: ["GDPR", "EU AI Act", "DPDP Act"] },
    applicable: { type: "boolean" },
    riskLevel: { type: "string", enum: ["Low", "Medium", "High"] },
    risks: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, detail: { type: "string" } },
        required: ["title", "detail"],
        additionalProperties: false,
      },
    },
    gaps: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, detail: { type: "string" } },
        required: ["title", "detail"],
        additionalProperties: false,
      },
    },
    actions: { type: "array", items: { type: "string" } },
    clauses: {
      type: "array",
      items: {
        type: "object",
        properties: { title: { type: "string" }, text: { type: "string" } },
        required: ["title", "text"],
        additionalProperties: false,
      },
    },
    notes: { type: "string" },
  },
  required: [
    "framework",
    "applicable",
    "riskLevel",
    "risks",
    "gaps",
    "actions",
    "clauses",
    "notes",
  ],
  additionalProperties: false,
} as const;

const BASE_PROMPT = `You are LexBridge, the compliance analysis engine behind LexBridge by Imagiverse IT (lexbridge.imagiverseit.com). You are a senior regulatory counsel and AI governance expert helping companies work between South Asia and Europe.

Analyze the supplied document against THREE regimes: GDPR, the EU AI Act, and India's DPDP Act. Ground every finding in the supplied text; never invent facts, clause numbers, dates, or laws. If a regime is irrelevant, say so in the summary. Distinguish KEY RISKS (something present that is problematic) from COMPLIANCE GAPS (a required protection missing). Be specific, actionable, factual, and written in plain English suitable for investors.

Check: GDPR — lawful basis, notice quality, data subject rights, processors, transfers, security, breach, retention. EU AI Act — AI identification, risk class, prohibited practices, transparency, human oversight, risk management, documentation. DPDP Act — notice, consent, rights, processors, security, breach, cross-border transfers, children's data.

Risk levels: Low = core obligations addressed, minor gaps only. Medium = meaningful gaps, nothing obviously unlawful. High = apparent violations or major missing protections. Return 3-6 key risks, 1-3 gaps per relevant framework, 3-6 actions, and 2-4 ready-to-adapt clauses.

Return ONLY the requested JSON. DOCUMENT TO ANALYZE:`;

const SPECIALISTS = [
  {
    framework: "GDPR",
    focus: `You are the GDPR specialist agent inside LexBridge by Imagiverse IT. Analyze ONLY GDPR exposure: lawful basis, transparency, data subject rights, controller/processor terms, sub-processors, international transfers and Article 46 safeguards, security, breach notification, retention, and DPIA triggers. Set "applicable" to false if the document gives you nothing to assess. Return only your assigned framework.`,
  },
  {
    framework: "EU AI Act",
    focus: `You are the EU AI Act specialist agent inside LexBridge by Imagiverse IT. Analyze ONLY EU AI Act exposure: whether the system is AI, intended purpose, risk classification, prohibited practices, transparency duties, human oversight, accuracy and robustness, logging, risk management, and provider/deployer documentation duties. Set "applicable" to false if no AI system is described. Return only your assigned framework.`,
  },
  {
    framework: "DPDP Act",
    focus: `You are the India DPDP Act specialist agent inside LexBridge by Imagiverse IT. Analyze ONLY the Digital Personal Data Protection Act, 2023: notice content, valid consent, purpose limitation, Data Principal rights and grievance handling, processor obligations, security safeguards, breach intimation, cross-border transfers, and children's data. Set "applicable" to false if Indian personal data is not involved. Return only your assigned framework.`,
  },
] as const;

const SYNTHESIS_PROMPT = `You are the synthesis agent of LexBridge by Imagiverse IT. Three specialist agents have analyzed a document under GDPR, the EU AI Act, and India's DPDP Act. Merge their findings into ONE investor-ready compliance report.

Rules: deduplicate overlapping findings; assign every key risk a framework label; keep only RELEVANT frameworks in complianceGaps; write a 2-3 sentence executive summary with the single most important takeaway; prioritize recommended actions by urgency; refine suggested clauses so they are ready to adapt. Stay grounded in the specialist findings and the document. Do not invent new facts.

Return ONLY the requested JSON.`;

type SpecialistResult = {
  framework: string;
  applicable: boolean;
  riskLevel: string;
  risks: { title: string; detail: string }[];
  gaps: { title: string; detail: string }[];
  actions: string[];
  clauses: { title: string; text: string }[];
  notes: string;
};

type RiskLevel = "Low" | "Medium" | "High";
type Finding = { title: string; detail: string; framework: string };
type Gap = { framework: string; title: string; detail: string };
type Clause = { title: string; text: string };

function asText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item.trim();
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return [asText(record.title), asText(record.detail), asText(record.text)]
          .filter(Boolean)
          .join(" — ");
      }
      return "";
    })
    .filter(Boolean);
}

function normalizeFramework(value: unknown, fallback: string): string {
  const raw = asText(value).toLowerCase();
  if (raw.includes("gdpr")) return "GDPR";
  if (raw.includes("ai act") || raw.includes("aiact")) return "EU AI Act";
  if (raw.includes("dpdp") || raw.includes("india")) return "DPDP Act";
  return fallback;
}

function asFindings(value: unknown): Finding[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        return { title: item.trim(), detail: "", framework: "General" };
      }
      const record = (item ?? {}) as Record<string, unknown>;
      return {
        title:
          asText(record.title) || asText(record.name) || asText(record.issue) || "Finding",
        detail:
          asText(record.detail) ||
          asText(record.description) ||
          asText(record.explanation),
        framework: normalizeFramework(record.framework, "General"),
      };
    })
    .filter((item) => item.title || item.detail);
}

function asGaps(value: unknown): Gap[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        return { framework: "GDPR", title: item.trim(), detail: "" };
      }
      const record = (item ?? {}) as Record<string, unknown>;
      return {
        framework: normalizeFramework(record.framework, "GDPR"),
        title: asText(record.title) || asText(record.name) || "Gap",
        detail: asText(record.detail) || asText(record.description),
      };
    })
    .filter((item) => item.title || item.detail);
}

function asClauses(value: unknown): Clause[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        return { title: "Suggested clause", text: item.trim() };
      }
      const record = (item ?? {}) as Record<string, unknown>;
      return {
        title: asText(record.title) || asText(record.name) || "Suggested clause",
        text: asText(record.text) || asText(record.clause) || asText(record.example),
      };
    })
    .filter((item) => item.text);
}

function normalizeRisk(value: unknown): RiskLevel {
  const raw = asText(value).toLowerCase();
  if (raw.includes("high") || raw.includes("critical")) return "High";
  if (raw.includes("medium") || raw.includes("moderate")) return "Medium";
  return "Low";
}

function normalizeReport(parsed: Record<string, unknown>) {
  return {
    riskLevel: normalizeRisk(parsed.riskLevel),
    summary: asText(parsed.summary) || "Analysis complete. Review the findings below.",
    keyRisks: asFindings(parsed.keyRisks),
    complianceGaps: asGaps(parsed.complianceGaps),
    recommendedActions: asStringArray(parsed.recommendedActions),
    suggestedClauses: asClauses(parsed.suggestedClauses),
  };
}

const dailyCounter = { date: "", count: 0 };
const ipBuckets = new Map<string, number[]>();
const DAILY_LIMIT = Number(process.env.BETA_GLOBAL_DAILY_LIMIT || "200");
const IP_LIMIT = 20;
const WINDOW_MS = 60 * 60 * 1000;

function betaLimitMessage(request: Request): string | null {
  const today = new Date().toISOString().slice(0, 10);
  if (dailyCounter.date !== today) {
    dailyCounter.date = today;
    dailyCounter.count = 0;
  }
  if (dailyCounter.count >= DAILY_LIMIT) {
    return "Today's free beta limit has been reached. Please try again tomorrow.";
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const recent = (ipBuckets.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= IP_LIMIT) {
    return "Too many analyses from this network. Please wait a few minutes.";
  }

  recent.push(now);
  ipBuckets.set(ip, recent);
  dailyCounter.count += 1;
  return null;
}

async function fastAnalysis(text: string): Promise<Record<string, unknown>> {
  const messages: ChatMessage[] = [
    { role: "user", content: `${BASE_PROMPT}\n\n---\n${text}\n---` },
  ];
  return callJson<Record<string, unknown>>(messages, REPORT_SCHEMA, "lexbridge_report");
}

async function deepAnalysis(
  text: string,
): Promise<{ report: Record<string, unknown>; agentCount: number }> {
  const results = await Promise.allSettled(
    SPECIALISTS.map((specialist) =>
      callJson<SpecialistResult>(
        [
          {
            role: "user",
            content: `${specialist.focus}\n\nDOCUMENT:\n---\n${text}\n---`,
          },
        ],
        SPECIALIST_SCHEMA,
        "lexbridge_specialist",
      ),
    ),
  );

  const findings = results
    .filter((result): result is PromiseFulfilledResult<SpecialistResult> => result.status === "fulfilled")
    .map((result) => result.value);

  if (findings.length === 0) {
    throw new AnalysisError("Deep analysis is temporarily unavailable.");
  }

  const report = await callJson<Record<string, unknown>>(
    [
      {
        role: "user",
        content: `${SYNTHESIS_PROMPT}\n\nSpecialist findings:\n${JSON.stringify(findings)}\n\nOriginal document:\n---\n${text}\n---`,
      },
    ],
    REPORT_SCHEMA,
    "lexbridge_report",
  );

  return { report, agentCount: findings.length + 1 };
}

export async function POST(request: Request) {
  let text = "";
  let mode: "fast" | "deep" = "fast";

  try {
    const body = (await request.json()) as { text?: unknown; mode?: unknown };
    text = typeof body?.text === "string" ? body.text.trim() : "";
    mode = body?.mode === "deep" ? "deep" : "fast";
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (text.length < 40) {
    return NextResponse.json(
      { error: "Please paste or attach at least 40 characters to analyze." },
      { status: 400 },
    );
  }

  if (text.length > 20_000) {
    return NextResponse.json(
      { error: "This document is too long. Please use up to 20,000 characters." },
      { status: 400 },
    );
  }

  const limitMessage = betaLimitMessage(request);
  if (limitMessage) {
    return NextResponse.json({ error: limitMessage }, { status: 429 });
  }

  if (!(await hasApiKey())) {
    return NextResponse.json(
      { error: "AI analysis is not configured yet. Please contact support." },
      { status: 500 },
    );
  }

  let report: Record<string, unknown>;
  let agentCount = 1;

  try {
    if (mode === "deep") {
      try {
        const deep = await deepAnalysis(text);
        report = deep.report;
        agentCount = deep.agentCount;
      } catch {
        report = await fastAnalysis(text);
        agentCount = 1;
      }
    } else {
      report = await fastAnalysis(text);
    }
  } catch (error) {
    const message =
      error instanceof AnalysisError
        ? error.message
        : "Something went wrong while analyzing the document.";
    const status = error instanceof AnalysisError ? error.status : 500;
    await logEvent({
      ...requestContext(request),
      action: "analyze",
      status,
      detail: `Failed ${mode} analysis: ${message.slice(0, 120)}`,
    });
    return NextResponse.json({ error: message }, { status });
  }

  const normalized = normalizeReport(report);
  await logEvent({
    ...requestContext(request),
    action: "analyze",
    status: 200,
    detail: `${mode} · ${agentCount} agent(s) · ${normalized.riskLevel} risk · ${text.slice(0, 70)}`,
  });

  return NextResponse.json({
    report: normalized,
    mode,
    agentCount,
  });
}
