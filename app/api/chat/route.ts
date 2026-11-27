import { NextResponse } from "next/server";
import { AnalysisError, callText, hasApiKey } from "@/lib/groq";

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

  if (!hasApiKey()) {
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

    return NextResponse.json({ answer: answer.trim() });
  } catch (error) {
    if (error instanceof AnalysisError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json(
      { error: "The question could not be answered. Please try again." },
      { status: 500 },
    );
  }
}
