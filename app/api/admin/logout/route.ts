import { NextResponse } from "next/server";
import { ADMIN_COOKIE, isAdmin } from "@/lib/admin-auth";
import { logEvent, requestContext } from "@/lib/admin-store";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (await isAdmin()) {
    await logEvent({
      ...requestContext(request),
      action: "admin.logout",
      status: 200,
      detail: "Admin session ended",
    });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(ADMIN_COOKIE);
  return response;
}
