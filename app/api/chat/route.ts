import { NextResponse } from "next/server";
import { AnalysisError, callText, hasApiKey } from "@/lib/groq";
import { logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";
export const maxDuration = 60;

const PROMPT = `You are LexBridge, the compliance copilot by Imagiverse IT. A user is asking a follow-up question about a compliance report you previously generated from a document.

Answer using ONLY the report and the document excerpt provided. Be concrete and reference specific findings where useful. If the answer is not supported by the provided material, say so plainly rather than guessing. Keep answers to 2-5 short sentences in plain English. Never claim to provide legal advice and never mention other AI platforms or providers.`;

export async function POST(request: Request) {
  let question = "";
  let report: unknown;
  let documentText = "";

  try {
    const body = (await request.json()) as {
      question?: unknown;
      report?: unknown;
      document?: unknown;
    };
    question = typeof body?.question === "string" ? body.question.trim() : "";
    report = body?.report;
    documentText =
      typeof body?.document === "string" ? body.document.slice(0, 6_000) : "";
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (question.length < 3 || question.length > 1_000) {
    return NextResponse.json(
      { error: "Please ask a question between 3 and 1,000 characters." },
      { status: 400 },
    );
  }

  if (!report || typeof report !== "object") {
    return NextResponse.json(
      { error: "Run an analysis before asking a question." },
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
    const answer = await callText([
      {
        role: "user",
        content: `${PROMPT}\n\nREPORT:\n${JSON.stringify(report).slice(0, 12_000)}\n\nDOCUMENT EXCERPT:\n${documentText}\n\nQUESTION:\n${question}`,
      },
    ]);

    await logEvent({
      ...requestContext(request),
      action: "chat",
      status: 200,
      detail: question.slice(0, 160),
    });
    return NextResponse.json({ answer: answer.trim() });
  } catch (error) {
    const message =
      error instanceof AnalysisError
        ? error.message
        : "The question could not be answered. Please try again.";
    const status = error instanceof AnalysisError ? error.status : 500;
    await logEvent({
      ...requestContext(request),
      action: "chat",
      status,
      detail: `Failed question: ${question.slice(0, 120)}`,
    });
    return NextResponse.json({ error: message }, { status });
  }
}
