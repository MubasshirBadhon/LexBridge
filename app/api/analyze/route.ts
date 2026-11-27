import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `You are LexBridge, the compliance analysis engine behind LexBridge by Imagiverse IT (lexbridge.imagiverseit.com). You are a senior regulatory counsel and AI governance expert who helps companies operating between South Asia and Europe turn dense documents into clear, decision-ready analysis.

Your job: analyze the user's document against THREE legal regimes at once and return a precise, structured report.

REGIMES AND WHAT TO CHECK
1. GDPR (EU General Data Protection Regulation)
   - lawful basis and purpose limitation; transparency and privacy notice quality
   - data subject rights (access, erasure, objection, portability)
   - processor / controller roles, Article 28 terms, sub-processor controls
   - international transfers, SCCs or other Article 46 safeguards
   - security measures, breach notification timelines, DPIA triggers, retention

2. EU AI Act
   - whether the described system is AI, its intended purpose and risk class
   - prohibited practices and high-risk classification triggers
   - transparency duties (informing people they interact with AI)
   - human oversight, accuracy/robustness, logging and risk management
   - technical documentation, conformity and provider/deployer responsibilities

3. India's DPDP Act (Digital Personal Data Protection Act, 2023)
   - notice content and quality; valid, informed, freely given consent
   - purpose limitation and Data Principal rights (access, correction, erasure, grievance)
   - processor obligations, security safeguards, breach intimation
   - cross-border transfer restrictions and children's data protections

ANALYSIS STANDARD
- Ground every finding in the supplied text. Quote or paraphrase what the document actually says. Never invent clause numbers, facts, dates, or laws.
- If a regime is not applicable to the document, state that briefly in the summary and do not manufacture findings for it.
- Distinguish between an actual risk (something present that is problematic) and a gap (a required protection that is missing).
- Prioritize concrete, material issues over generic boilerplate. Be specific enough that a lawyer or founder can act on it.
- Write in crisp, plain English. Avoid legalese where plain words work. Be balanced and factual — this report may be shown to investors.
- Risk levels: Low = core obligations addressed, only minor gaps. Medium = meaningful gaps or ambiguity, nothing obviously unlawful. High = apparent violations, prohibited practices, or major missing protections.

OUTPUT FORMAT
Return ONLY a JSON object with these exact keys. No markdown fences, no commentary outside the JSON.

{
  "riskLevel": "Low" | "Medium" | "High",
  "summary": "2-3 sentence executive summary of the overall compliance posture and the single most important takeaway",
  "keyRisks": [
    { "title": "short label", "detail": "what the issue is and why it matters", "framework": "GDPR" | "EU AI Act" | "DPDP Act" | "General" }
  ],
  "complianceGaps": [
    { "framework": "GDPR" | "EU AI Act" | "DPDP Act", "title": "missing protection", "detail": "what is absent and what should be added" }
  ],
  "recommendedActions": [
    "a specific, prioritized next step"
  ],
  "suggestedClauses": [
    { "title": "clause name", "text": "a ready-to-adapt clause example of 1-3 sentences" }
  ]
}

Aim for 3-6 key risks, at least 1-3 gaps per relevant framework, 3-6 recommended actions, and 2-4 suggested clauses. Keep each item under 45 words where possible.`;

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

function normalizeFramework(value: unknown): string {
  const raw = asText(value).toLowerCase();
  if (raw.includes("gdpr")) return "GDPR";
  if (raw.includes("ai act") || raw.includes("aiact")) return "EU AI Act";
  if (raw.includes("dpdp") || raw.includes("india")) return "DPDP Act";
  return "General";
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
        framework: normalizeFramework(record.framework),
      };
    })
    .filter((item) => item.title || item.detail);
}

function asGaps(value: unknown): Gap[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        return { framework: "General", title: item.trim(), detail: "" };
      }
      const record = (item ?? {}) as Record<string, unknown>;
      return {
        framework: normalizeFramework(record.framework),
        title:
          asText(record.title) || asText(record.name) || asText(record.gap) || "Gap",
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
  if (raw.includes("high") || raw.includes("critical") || raw.includes("severe")) return "High";
  if (raw.includes("medium") || raw.includes("moderate") || raw.includes("elevated")) return "Medium";
  return "Low";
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
      { error: "Please paste at least 40 characters of text to analyze." },
      { status: 400 },
    );
  }

  if (text.length > 20_000) {
    return NextResponse.json(
      { error: "This document is too long. Please paste up to 20,000 characters." },
      { status: 400 },
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GROQ_API_KEY is not configured. Add it to Vercel environment variables and redeploy.",
      },
      { status: 500 },
    );
  }

  try {
    const response = await fetch(GROQ_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "user",
            content: `Analyze this document:\n\n---\n${text}\n---`,
          },
        ],
        response_format: { type: "json_object" },
        temperature: 0.2,
        max_tokens: 2400,
      }),
      signal: AbortSignal.timeout(50_000),
    });

    if (!response.ok) {
      let message = `Groq request failed (${response.status}).`;
      try {
        const upstream = (await response.json()) as { error?: { message?: string } };
        if (upstream?.error?.message) message = upstream.error.message;
      } catch {
        // Keep the generic message when the upstream error is not JSON.
      }
      if (response.status === 401) {
        message = "The Groq API key is invalid or has been revoked.";
      }
      if (response.status === 429) {
        message = "Groq rate limit reached. Please wait a moment and try again.";
      }
      return NextResponse.json(
        { error: message },
        { status: response.status === 429 ? 429 : 502 },
      );
    }

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Groq returned an empty response.");
    }

    const cleaned = content
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "");
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;

    const report = {
      riskLevel: normalizeRisk(parsed.riskLevel),
      summary:
        asText(parsed.summary) ||
        "Analysis complete. Review the findings below for details.",
      keyRisks: asFindings(parsed.keyRisks),
      complianceGaps: asGaps(parsed.complianceGaps),
      recommendedActions: asStringArray(parsed.recommendedActions),
      suggestedClauses: asClauses(parsed.suggestedClauses),
    };

    return NextResponse.json({ report });
  } catch (error) {
    const message =
      error instanceof Error && error.name === "TimeoutError"
        ? "Analysis took too long. Please try again with a shorter document."
        : error instanceof Error
          ? error.message
          : "Something went wrong while analyzing the document.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
