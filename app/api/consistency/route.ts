import { NextResponse } from "next/server";
import { AnalysisError, callJson, hasApiKey } from "@/lib/groq";
import { logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";
export const maxDuration = 60;

const SCHEMA = {
  type: "object",
  properties: {
    consistency: {
      type: "string",
      enum: ["Consistent", "Minor conflicts", "Major conflicts"],
    },
    summary: { type: "string" },
    conflicts: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          documentA: { type: "string" },
          documentB: { type: "string" },
          detail: { type: "string" },
          framework: {
            type: "string",
            enum: ["GDPR", "EU AI Act", "DPDP Act", "General"],
          },
          severity: { type: "string", enum: ["Low", "Medium", "High"] },
        },
        required: [
          "title",
          "documentA",
          "documentB",
          "detail",
          "framework",
          "severity",
        ],
        additionalProperties: false,
      },
    },
    alignments: {
      type: "array",
      items: {
        type: "object",
        properties: { topic: { type: "string" }, detail: { type: "string" } },
        required: ["topic", "detail"],
        additionalProperties: false,
      },
    },
    actions: { type: "array", items: { type: "string" } },
  },
  required: ["consistency", "summary", "conflicts", "alignments", "actions"],
  additionalProperties: false,
} as const;

const PROMPT = `You are the cross-document consistency agent of LexBridge by Imagiverse IT. You receive two or three documents from the same organisation — typically a contract, a privacy policy, and an AI system description.

Your job is DIFFERENT from summarising a document: find contradictions BETWEEN documents that create real compliance exposure under GDPR, the EU AI Act, and India's DPDP Act.

Look specifically for:
- one document permits international transfers while another says data never leaves the country
- a privacy policy denies AI processing while the AI description describes automated decisions or profiling
- inconsistent purposes, retention periods, or legal bases
- consent language in one document that contradicts the other
- controller/processor roles that are described differently
- security, breach notification, or data subject rights commitments that conflict

Rules: report only contradictions actually supported by the supplied text; quote or paraphrase both sides. Do not invent facts. If the documents are consistent, say so clearly and list what aligns. Prioritise conflicts that would be discovered by a regulator or enterprise buyer during due diligence. Write in crisp plain English suitable for an investor-facing product.

Return ONLY the requested JSON.`;

export async function POST(request: Request) {
  let documents: { label: string; text: string }[] = [];

  try {
    const body = (await request.json()) as { documents?: unknown };
    if (Array.isArray(body?.documents)) {
      documents = body.documents
        .filter(
          (item): item is { label: string; text: string } =>
            Boolean(
              item &&
                typeof item === "object" &&
                typeof (item as { label?: unknown }).label === "string" &&
                typeof (item as { text?: unknown }).text === "string",
            ),
        )
        .map((item) => ({
          label: item.label.slice(0, 60),
          text: item.text.trim().slice(0, 15_000),
        }));
    }
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const usable = documents.filter((document) => document.text.length >= 40);
  if (usable.length < 2 || usable.length > 3) {
    return NextResponse.json(
      { error: "Please provide 2 or 3 documents with at least 40 characters each." },
      { status: 400 },
    );
  }

  if (usable.reduce((total, document) => total + document.text.length, 0) > 30_000) {
    return NextResponse.json(
      { error: "The combined documents are too long. Please use up to 30,000 characters." },
      { status: 400 },
    );
  }

  if (!(await hasApiKey())) {
    return NextResponse.json(
      { error: "AI analysis is not configured yet. Please contact support." },
      { status: 500 },
    );
  }

  try {
    const result = await callJson<Record<string, unknown>>(
      [
        {
          role: "user",
          content: `${PROMPT}\n\n${usable
            .map((document) => `### ${document.label}\n${document.text}`)
            .join("\n\n---\n\n")}`,
        },
      ],
      SCHEMA,
      "lexbridge_consistency_check",
    );

    await logEvent({
      ...requestContext(request),
      action: "consistency",
      status: 200,
      detail: `Compared ${usable.length} documents`,
    });
    return NextResponse.json({ result });
  } catch (error) {
    const message =
      error instanceof AnalysisError
        ? error.message
        : "The consistency check could not be completed.";
    const status = error instanceof AnalysisError ? error.status : 500;
    await logEvent({
      ...requestContext(request),
      action: "consistency",
      status,
      detail: `Failed check: ${message.slice(0, 120)}`,
    });
    return NextResponse.json({ error: message }, { status });
  }
}
