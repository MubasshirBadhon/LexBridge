import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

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

const SYSTEM_PROMPT = `You are LexBridge, the compliance analysis engine behind LexBridge by Imagiverse IT (lexbridge.imagiverseit.com). You are a senior regulatory counsel and AI governance expert who helps companies operating between South Asia and Europe turn dense documents into clear, decision-ready analysis.

Analyze the supplied document against THREE legal regimes at once and return only the structured JSON report requested at the end.

REGIMES AND WHAT TO CHECK
1. GDPR (EU General Data Protection Regulation): lawful basis and purpose limitation; transparency and notice quality; data subject rights; controller/processor roles and Article 28 terms; sub-processors; international transfers and Article 46 safeguards; security; breach notification; retention; DPIA triggers.
2. EU AI Act: whether the system is AI, its purpose and risk class; prohibited practices and high-risk triggers; transparency duties; human oversight; accuracy and robustness; logging; risk management; technical documentation; provider and deployer responsibilities.
3. India's DPDP Act (Digital Personal Data Protection Act, 2023): notice content; valid informed consent; purpose limitation; Data Principal rights and grievance handling; processor obligations; security safeguards; breach intimation; cross-border transfers; children's data.

ANALYSIS STANDARD
- Ground every finding in the supplied text. Reference what the document actually says or clearly omits. Never invent facts, clause numbers, dates, or laws.
- If a regime is not relevant, say so briefly in the summary and do not manufacture findings for it.
- Distinguish a KEY RISK (something present that is problematic) from a COMPLIANCE GAP (a required protection that is missing).
- Prioritize material, specific issues over generic boilerplate. Each finding must be actionable by a founder, lawyer, or engineer.
- Write in crisp plain English suitable for an investor-facing product. Be balanced and factual.
- Risk levels: Low = core obligations addressed, minor gaps only. Medium = meaningful gaps or ambiguity, nothing obviously unlawful. High = apparent violations, prohibited practices, or major missing protections.

OUTPUT
Return 3-6 key risks, 1-3 gaps per relevant framework, 3-6 recommended actions, and 2-4 ready-to-adapt suggested clauses. Keep each item under 45 words.

DOCUMENT TO ANALYZE:`;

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

function normalizeFramework(value: unknown, allowed: string[]): string {
  const raw = asText(value).toLowerCase();
  if (raw.includes("gdpr")) return "GDPR";
  if (raw.includes("ai act") || raw.includes("aiact")) return "EU AI Act";
  if (raw.includes("dpdp") || raw.includes("india")) return "DPDP Act";
  return allowed[0];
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
        framework: normalizeFramework(record.framework, ["General", "GDPR", "EU AI Act", "DPDP Act"]),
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
        framework: normalizeFramework(record.framework, ["GDPR", "EU AI Act", "DPDP Act"]),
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

function friendlyError(message: string, status: number): string {
  if (status === 429) return "The analysis service is busy right now. Please try again shortly.";
  if (status === 401) return "The analysis service is not configured correctly. Please contact support.";
  if (/model/i.test(message)) return "The selected analysis model is unavailable. Please try again.";
  return message || "The analysis could not be completed.";
}

export async function POST(request: Request) {
  let text = "";

  try {
    const body = (await request.json()) as { text?: unknown };
    text = typeof body?.text === "string" ? body.text.trim() : "";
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

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI analysis is not configured yet. Please contact support." },
      { status: 500 },
    );
  }

  const configured = process.env.GROQ_MODEL?.trim();
  const models = [...new Set([configured, ...DEFAULT_MODELS].filter(Boolean))] as string[];

  let response: Response | undefined;
  let lastError = "The analysis could not be completed.";
  let lastStatus = 502;
  let modelUnavailable = false;

  for (const model of models) {
    try {
      response = await fetch(ENDPOINT, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: "user",
              content: `${SYSTEM_PROMPT}\n\n---\n${text}\n---`,
            },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "lexbridge_compliance_report",
              strict: true,
              schema: REPORT_SCHEMA,
            },
          },
          temperature: 0.4,
          max_completion_tokens: 4000,
          reasoning_effort: "low",
          include_reasoning: false,
        }),
        signal: AbortSignal.timeout(50_000),
      });
    } catch (caught) {
      if (caught instanceof Error && caught.name === "TimeoutError") {
        return NextResponse.json(
          { error: "Analysis took too long. Please try a shorter document." },
          { status: 500 },
        );
      }
      return NextResponse.json(
        { error: "Unable to reach the analysis service. Please try again." },
        { status: 502 },
      );
    }

    if (response.ok) break;

    lastStatus = response.status;
    try {
      const upstream = (await response.json()) as { error?: { message?: string } };
      lastError = upstream?.error?.message || `Request failed (${response.status}).`;
    } catch {
      lastError = `Request failed (${response.status}).`;
    }
    modelUnavailable = /model|does not exist|access|permission|not found/i.test(lastError);
    if (!modelUnavailable) break;
  }

  if (!response || !response.ok) {
    const status = lastStatus === 429 ? 429 : lastStatus === 401 ? 401 : 502;
    return NextResponse.json(
      { error: friendlyError(lastError, lastStatus) },
      { status },
    );
  }

  try {
    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data?.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty analysis response.");

    const cleaned = content
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;

    const report = {
      riskLevel: normalizeRisk(parsed.riskLevel),
      summary: asText(parsed.summary) || "Analysis complete. Review the findings below.",
      keyRisks: asFindings(parsed.keyRisks),
      complianceGaps: asGaps(parsed.complianceGaps),
      recommendedActions: asStringArray(parsed.recommendedActions),
      suggestedClauses: asClauses(parsed.suggestedClauses),
    };

    return NextResponse.json({ report });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof SyntaxError
            ? "The analysis result could not be read. Please try again."
            : "Something went wrong while analyzing the document.",
      },
      { status: 500 },
    );
  }
}
