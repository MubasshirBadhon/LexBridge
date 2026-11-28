import { NextResponse } from "next/server";
import {
  currentPasswordHash,
  hashPassword,
  isAdmin,
  verifyPassword,
} from "@/lib/admin-auth";
import { logEvent, requestContext, updateState } from "@/lib/admin-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let current = "";
  let next = "";
  try {
    const body = (await request.json()) as { current?: unknown; next?: unknown };
    current = typeof body.current === "string" ? body.current : "";
    next = typeof body.next === "string" ? body.next : "";
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!(await verifyPassword(current, await currentPasswordHash()))) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 403 });
  }

  if (next.length < 8 || next.length > 128) {
    return NextResponse.json(
      { error: "New password must be between 8 and 128 characters." },
      { status: 400 },
    );
  }

  await updateState((state) => {
    state.passwordHash = hashPassword(next);
  });

  await logEvent({
    ...requestContext(request),
    action: "admin.password.changed",
    status: 200,
    detail: "Admin password updated",
  });

  return NextResponse.json({ ok: true });
}
