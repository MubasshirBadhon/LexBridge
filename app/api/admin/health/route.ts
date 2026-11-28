import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import {
  effectiveKey,
  logEvent,
  requestContext,
  updateState,
  type HealthResult,
} from "@/lib/admin-store";

export const runtime = "nodejs";
export const maxDuration = 60;

type Probe = { ok: boolean; error?: string };

async function timedProbe(run: () => Promise<Probe>): Promise<Probe & { latencyMs: number }> {
  const started = Date.now();
  try {
    const result = await run();
    return { ...result, latencyMs: Date.now() - started };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Request failed",
    };
  }
}

async function checkModels(endpoint: string, key: string): Promise<Probe> {
  const response = await fetch(endpoint, {
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (response.ok) return { ok: true };
  return { ok: false, error: `HTTP ${response.status}` };
}

async function checkOcr(key: string): Promise<Probe> {
  const form = new FormData();
  form.append("apikey", key);
  form.append("language", "eng");
  form.append("file", new Blob(["LexBridge admin connectivity check"], { type: "text/plain" }), "check.txt");
  const response = await fetch("https://api.ocr.space/parse/image", {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(12_000),
  });
  const data = (await response.json()) as { IsErroredOnProcessing?: boolean };
  if (response.ok && !data.IsErroredOnProcessing) return { ok: true };
  return { ok: false, error: data.IsErroredOnProcessing ? "Key rejected" : `HTTP ${response.status}` };
}

async function checkCloudflare(account: string, token: string): Promise<Probe> {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  const data = (await response.json()) as { success?: boolean };
  if (response.ok && data.success) return { ok: true };
  return { ok: false, error: `HTTP ${response.status}` };
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const checks: { name: string; run: () => Promise<Probe>; needed: string[] }[] = [
    {
      name: "GROQ_API_KEY",
      needed: ["GROQ_API_KEY"],
      run: async () =>
        checkModels(
          "https://api.groq.com/openai/v1/models",
          await effectiveKey("GROQ_API_KEY"),
        ),
    },
    {
      name: "OPENROUTER_API_KEY",
      needed: ["OPENROUTER_API_KEY"],
      run: async () =>
        checkModels(
          "https://openrouter.ai/api/v1/models",
          await effectiveKey("OPENROUTER_API_KEY"),
        ),
    },
    {
      name: "CEREBRAS_API_KEY",
      needed: ["CEREBRAS_API_KEY"],
      run: async () =>
        checkModels(
          "https://api.cerebras.ai/v1/models",
          await effectiveKey("CEREBRAS_API_KEY"),
        ),
    },
    {
      name: "OCR_SPACE_API_KEY",
      needed: ["OCR_SPACE_API_KEY"],
      run: async () => checkOcr(await effectiveKey("OCR_SPACE_API_KEY")),
    },
    {
      name: "CF_API_TOKEN",
      needed: ["CF_ACCOUNT_ID", "CF_API_TOKEN"],
      run: async () =>
        checkCloudflare(
          await effectiveKey("CF_ACCOUNT_ID"),
          await effectiveKey("CF_API_TOKEN"),
        ),
    },
    {
      name: "POLLINATIONS_API_KEY",
      needed: ["POLLINATIONS_API_KEY"],
      run: async () =>
        checkModels(
          "https://gen.pollinations.ai/v1/models",
          await effectiveKey("POLLINATIONS_API_KEY"),
        ),
    },
  ];

  const results: Record<string, HealthResult> = {};

  for (const check of checks) {
    const values = await Promise.all(check.needed.map((name) => effectiveKey(name)));
    const configured = values.every(Boolean);
    const checkedAt = new Date().toISOString();

    if (!configured) {
      results[check.name] = {
        name: check.name,
        configured: false,
        ok: false,
        error: "Not configured",
        checkedAt,
      };
      continue;
    }

    const probe = await timedProbe(check.run);
    results[check.name] = {
      name: check.name,
      configured: true,
      ok: probe.ok,
      latencyMs: probe.latencyMs,
      error: probe.error,
      checkedAt,
    };
  }

  results.PASSPORT_SECRET = {
    name: "PASSPORT_SECRET",
    configured: Boolean(await effectiveKey("PASSPORT_SECRET")),
    ok: Boolean(await effectiveKey("PASSPORT_SECRET")),
    error: "No remote endpoint to test",
    checkedAt: new Date().toISOString(),
  };

  await updateState((state) => {
    state.health = results;
  });

  await logEvent({
    ...requestContext(request),
    action: "admin.health.checked",
    status: 200,
    detail: `Checked ${Object.keys(results).length} credentials`,
  });

  return NextResponse.json({ results });
}
