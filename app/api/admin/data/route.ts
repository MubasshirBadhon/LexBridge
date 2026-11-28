import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { readState, storageMode } from "@/lib/admin-store";

export const runtime = "nodejs";

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const state = await readState();
  return NextResponse.json({
    logs: state.logs,
    messages: state.messages,
    storage: storageMode(),
  });
}
