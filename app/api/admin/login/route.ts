import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_EMAIL,
  cookieOptions,
  createSession,
  currentPasswordHash,
  verifyPassword,
} from "@/lib/admin-auth";
import { logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const context = requestContext(request);
  let email = "";
  let password = "";

  try {
    const body = (await request.json()) as { email?: unknown; password?: unknown };
    email = typeof body.email === "string" ? body.email.trim() : "";
    password = typeof body.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const valid =
    email.toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
    (await verifyPassword(password, await currentPasswordHash()));

  if (!valid) {
    await logEvent({
      ...context,
      action: "admin.login.failed",
      status: 401,
      detail: `Failed login attempt for ${email || "unknown"}`,
    });
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await logEvent({
    ...context,
    action: "admin.login.success",
    status: 200,
    detail: "Admin session started",
  });

  const response = NextResponse.json({ ok: true, email: ADMIN_EMAIL });
  response.cookies.set(ADMIN_COOKIE, createSession(ADMIN_EMAIL), cookieOptions);
  return response;
}
