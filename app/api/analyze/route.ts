import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";

const SYSTEM_PROMPT = `You are LexBridge, an expert AI compliance copilot built by Imagiverse IT. You help companies operating between South Asia and Europe understand regulatory exposure in documents.

Analyze the user's document against ALL THREE of these regimes:
1. GDPR (EU General Data Protection Regulation) — lawful basis, transparency, data subject rights, processors, international transfers, breach notification, DPIAs.
2. EU AI Act — AI system classification, prohibited/high-risk uses, transparency duties, human oversight, risk management, documentation and conformity obligations.
3. India's DPDP Act (Digital Personal Data Protection Act, 2023) — notice, consent, purpose limitation, data principal rights, processor obligations, security safeguards, breach reporting.

Rules:
- Base every finding ONLY on the text provided. Never invent facts, clause numbers, or obligations that are not supported by the document.
- If a regime is not relevant to the document, say so briefly in the summary instead of forcing findings.
- Be concrete and reference what the document actually says (or clearly does not say).
- Write in concise, plain English suitable for founders, legal teams and investors.
- Return ONLY a JSON object. No markdown, no commentary outside the JSON.

JSON schema (exact keys):
{
  "riskLevel": "Low" | "Medium" | "High",
  "summary": "2-3 sentence executive summary of the overall compliance posture",
  "keyRisks": [
    { "title": "short label", "detail": "what the issue is and why it matters", "framework": "GDPR" | "EU AI Act" | "DPDP Act" | "General" }
  ],
  "missingClauses": [
    { "title": "short label", "detail": "the specific protection or clause that is absent", "framework": "GDPR" | "EU AI Act" | "DPDP Act" | "General" }
  ],
  "recommendedActions": [
    "a specific, actionable next step"
  ],
  "suggestedClauses": [
    { "title": "clause name", "text": "a ready-to-adapt clause example, 1-3 sentences" }
  ]
}

Risk level guidance:
- Low: document already addresses the major obligations with only minor gaps.
- Medium: meaningful gaps or ambiguities exist but nothing obviously unlawful.
- High: clear violations, prohibited practices, or major missing protections.

Aim for 3-6 key risks, 3-6 missing clauses, 3-6 recommended actions and 2-4 suggested clauses. Keep each item under 40 words where possible.`;

type RiskLevel = "Low" | "Medium" | "High";
type Finding = { title: string; detail: string; framework: string };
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

function asFindings(value: unknown): Finding[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") {
        return { title: item.trim(), detail: "", framework: "General" };
      }
      const record = (item ?? {}) as Record<string, unknown>;
      const title =
        asText(record.title) || asText(record.name) || asText(record.issue) || "Finding";
      const detail =
        asText(record.detail) || asText(record.description) || asText(record.explanation);
      const framework = asText(record.framework) || "General";
      return { title, detail, framework };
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
            content: `Analyze the following document:\n\n---\n${text}\n---`,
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
        const upstream = (await response.json()) as {
          error?: { message?: string };
        };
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
      missingClauses: asFindings(parsed.missingClauses),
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
