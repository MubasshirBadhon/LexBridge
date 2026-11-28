import { NextResponse } from "next/server";
import { ADMIN_EMAIL, isAdmin } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function GET() {
  const ok = await isAdmin();
  return NextResponse.json({ ok, email: ok ? ADMIN_EMAIL : null });
}
