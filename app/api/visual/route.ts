import { NextResponse } from "next/server";
import { effectiveKey, logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";
export const maxDuration = 60;

type Report = {
  riskLevel?: unknown;
  summary?: unknown;
  keyRisks?: unknown[];
  complianceGaps?: { framework?: unknown }[];
};

function buildPrompt(report: Report): string {
  const risk = typeof report.riskLevel === "string" ? report.riskLevel : "Medium";
  const risks = Array.isArray(report.keyRisks) ? report.keyRisks.length : 0;
  const gaps = Array.isArray(report.complianceGaps) ? report.complianceGaps.length : 0;
  const frameworks = [
    ...new Set(
      (report.complianceGaps ?? [])
        .map((gap) => (typeof gap?.framework === "string" ? gap.framework : ""))
        .filter(Boolean),
    ),
  ];

  return (
    "Premium abstract compliance-intelligence infographic background for an " +
    "enterprise legal-tech dashboard. Deep navy base, subtle cyan and indigo " +
    "gradient data lines, faint technical grid, three vertical columns suggesting " +
    "GDPR, EU AI Act and India DPDP Act, a soft central risk heatmap glow, clean " +
    "minimal geometric shapes, trustworthy investor-ready aesthetic. No text, no " +
    `letters, no logos, no people. Context: ${risk} overall risk, ${risks} key ` +
    `findings, ${gaps} gaps across ${frameworks.join(", ") || "three regimes"}.`
  );
}

export async function POST(request: Request) {
  let report: Report;
  try {
    const body = (await request.json()) as { report?: Report };
    report = body?.report ?? {};
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!report || typeof report !== "object") {
    return NextResponse.json(
      { error: "Run an analysis before generating a visual." },
      { status: 400 },
    );
  }

  const prompt = buildPrompt(report);
  const account = await effectiveKey("CF_ACCOUNT_ID");
  const token = await effectiveKey("CF_API_TOKEN");

  if (account && token) {
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt,
            width: 1024,
            height: 1024,
            num_steps: 4,
          }),
          signal: AbortSignal.timeout(55_000),
        },
      );

      const data = (await response.json()) as {
        success?: boolean;
        result?: { image?: string };
        errors?: { message?: string }[];
      };

      if (response.ok && data?.result?.image) {
        await logEvent({
          ...requestContext(request),
          action: "visual",
          status: 200,
          detail: "Generated compliance visual via Cloudflare Workers AI",
        });
        return NextResponse.json({
          image: `data:image/jpeg;base64,${data.result.image}`,
          provider: "Cloudflare Workers AI",
        });
      }
    } catch {
      // Fall through to the alternate provider.
    }
  }

  const pollinationsKey = await effectiveKey("POLLINATIONS_API_KEY");
  if (pollinationsKey) {
    try {
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&key=${encodeURIComponent(pollinationsKey)}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(55_000) });
      if (response.ok) {
        const buffer = await response.arrayBuffer();
        await logEvent({
          ...requestContext(request),
          action: "visual",
          status: 200,
          detail: "Generated compliance visual via Pollinations",
        });
        return NextResponse.json({
          image: `data:image/jpeg;base64,${Buffer.from(buffer).toString("base64")}`,
          provider: "Pollinations",
        });
      }
    } catch {
      // Fall through to the configuration error.
    }
  }

  return NextResponse.json(
    {
      error:
        "Image generation is not configured yet. Add CF_ACCOUNT_ID and CF_API_TOKEN, or POLLINATIONS_API_KEY.",
    },
    { status: 501 },
  );
}
