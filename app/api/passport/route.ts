import { NextResponse } from "next/server";
import { logEvent, requestContext } from "@/lib/admin-store";
import {
  calculateScore,
  passportId,
  signPassport,
  type PassportData,
} from "@/lib/passport";

export const runtime = "nodejs";

type IncomingReport = {
  summary?: unknown;
  riskLevel?: unknown;
  keyRisks?: unknown[];
  complianceGaps?: { framework?: unknown }[];
};

export async function POST(request: Request) {
  let body: {
    company?: unknown;
    website?: unknown;
    corridor?: unknown;
    report?: IncomingReport;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const company = typeof body.company === "string" ? body.company.trim() : "";
  if (company.length < 2 || company.length > 80) {
    return NextResponse.json(
      { error: "Please enter a company name between 2 and 80 characters." },
      { status: 400 },
    );
  }

  const report = body.report;
  if (!report || typeof report !== "object") {
    return NextResponse.json(
      { error: "Run an analysis before creating a passport." },
      { status: 400 },
    );
  }

  const rawRisk = typeof report.riskLevel === "string" ? report.riskLevel.toLowerCase() : "";
  const riskLevel: PassportData["riskLevel"] = rawRisk.includes("high")
    ? "High"
    : rawRisk.includes("medium")
      ? "Medium"
      : "Low";

  const keyRisks = Array.isArray(report.keyRisks) ? report.keyRisks.length : 0;
  const gaps = Array.isArray(report.complianceGaps) ? report.complianceGaps.length : 0;
  const frameworks = [
    ...new Set(
      (report.complianceGaps ?? [])
        .map((gap) =>
          typeof gap?.framework === "string" ? gap.framework : "",
        )
        .filter(Boolean),
    ),
  ];
  if (frameworks.length === 0) frameworks.push("GDPR", "EU AI Act", "DPDP Act");

  const core = {
    company,
    website:
      typeof body.website === "string" ? body.website.trim().slice(0, 120) : "",
    corridor:
      typeof body.corridor === "string" && body.corridor.trim()
        ? body.corridor.trim().slice(0, 80)
        : "South Asia ↔ Europe",
    riskLevel,
    score: calculateScore(riskLevel, keyRisks, gaps),
    summary:
      typeof report.summary === "string"
        ? report.summary.trim().slice(0, 900)
        : "Compliance analysis completed with LexBridge.",
    keyRisks,
    gaps,
    frameworks,
    issuedAt: new Date().toISOString(),
  };

  const id = passportId(core);
  const signed = signPassport({ ...core, id });

  await logEvent({
    ...requestContext(request),
    action: "passport.issued",
    status: 200,
    detail: `${company} · ${riskLevel} · score ${core.score}`,
  });

  return NextResponse.json({
    id,
    url: `/passport/view?d=${encodeURIComponent(signed.body)}&s=${encodeURIComponent(signed.sig)}`,
  });
}
