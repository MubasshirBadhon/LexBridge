import { NextResponse } from "next/server";
import { logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";
export const maxDuration = 30;

const OCR_ENDPOINT = "https://api.ocr.space/parse/image";

export async function POST(request: Request) {
  const apiKey = process.env.OCR_SPACE_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OCR is not configured yet. Please contact support." },
      { status: 501 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid upload." }, { status: 400 });
  }

  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }

  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "Scanned files must be smaller than 5 MB." },
      { status: 400 },
    );
  }

  const upstream = new FormData();
  upstream.append("apikey", apiKey);
  upstream.append("language", "eng");
  upstream.append("isOverlayRequired", "false");
  upstream.append("file", file, file.name || "document.pdf");

  try {
    const response = await fetch(process.env.OCR_SPACE_URL || OCR_ENDPOINT, {
      method: "POST",
      body: upstream,
      signal: AbortSignal.timeout(30_000),
    });

    const data = (await response.json()) as {
      IsErroredOnProcessing?: boolean;
      ErrorMessage?: string;
      ParsedResults?: { ParsedText?: string }[];
    };

    if (!response.ok || data?.IsErroredOnProcessing) {
      return NextResponse.json(
        { error: data?.ErrorMessage || "The OCR service could not read that file." },
        { status: 502 },
      );
    }

    const text = (data?.ParsedResults ?? [])
      .map((result) => result.ParsedText ?? "")
      .join("\n")
      .trim();

    if (!text) {
      return NextResponse.json(
        { error: "No readable text was found in that file." },
        { status: 422 },
      );
    }

    await logEvent({
      ...requestContext(request),
      action: "ocr",
      status: 200,
      detail: `Read ${text.length} characters from ${file.name || "upload"}`,
    });
    return NextResponse.json({ text });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the OCR service. Please try again." },
      { status: 502 },
    );
  }
}
