import { NextResponse } from "next/server";
import { logEvent, requestContext, updateState } from "@/lib/admin-store";

export const runtime = "nodejs";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  const context = requestContext(request);
  let name = "";
  let email = "";
  let message = "";

  try {
    const body = (await request.json()) as {
      name?: unknown;
      email?: unknown;
      message?: unknown;
    };
    name = typeof body.name === "string" ? body.name.trim() : "";
    email = typeof body.email === "string" ? body.email.trim() : "";
    message = typeof body.message === "string" ? body.message.trim() : "";
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 120) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  if (message.length < 10 || message.length > 2000) {
    return NextResponse.json(
      { error: "Message must be between 10 and 2,000 characters." },
      { status: 400 },
    );
  }

  await updateState((state) => {
    state.messages.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      at: new Date().toISOString(),
      name,
      email,
      message,
      ip: context.ip,
      userAgent: context.userAgent,
    });
    state.messages = state.messages.slice(0, 100);
  });

  await logEvent({
    ...context,
    action: "contact.message",
    status: 200,
    detail: `Message from ${name} <${email}>`,
  });

  return NextResponse.json({ ok: true });
}
