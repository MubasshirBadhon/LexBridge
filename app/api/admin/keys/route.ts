import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import {
  ADMIN_KEYS,
  logEvent,
  maskSecret,
  readState,
  requestContext,
  updateState,
} from "@/lib/admin-store";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const state = await readState();
  const keys = ADMIN_KEYS.map((name) => {
    const override = state.keys[name] || "";
    const value = override || process.env[name] || "";
    return {
      name,
      configured: Boolean(value),
      masked: maskSecret(value),
      source: override ? "override" : value ? "environment" : "none",
      health: state.health[name] ?? null,
    };
  });

  return NextResponse.json({ keys });
}

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let key = "";
  let value = "";
  try {
    const body = (await request.json()) as { key?: unknown; value?: unknown };
    key = typeof body.key === "string" ? body.key.trim() : "";
    value = typeof body.value === "string" ? body.value.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!ADMIN_KEYS.includes(key as (typeof ADMIN_KEYS)[number])) {
    return NextResponse.json({ error: "Unknown key." }, { status: 400 });
  }
  if (value.length > 1000) {
    return NextResponse.json({ error: "That value is too long." }, { status: 400 });
  }

  await updateState((state) => {
    if (value) state.keys[key] = value;
    else delete state.keys[key];
  });

  await logEvent({
    ...requestContext(request),
    action: value ? "admin.key.updated" : "admin.key.cleared",
    status: 200,
    detail: `${key} ${value ? "updated" : "override cleared"}`,
  });

  return NextResponse.json({ ok: true });
}
