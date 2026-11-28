import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const SECRET = process.env.PASSPORT_SECRET || "lexbridge-beta-passport-secret";

export type PassportData = {
  company: string;
  website: string;
  corridor: string;
  riskLevel: "Low" | "Medium" | "High";
  score: number;
  summary: string;
  keyRisks: number;
  gaps: number;
  frameworks: string[];
  issuedAt: string;
  id: string;
};

export function calculateScore(
  riskLevel: string,
  keyRisks: number,
  gaps: number,
): number {
  const penalty =
    (riskLevel === "High" ? 22 : riskLevel === "Medium" ? 10 : 0) +
    Math.min(gaps * 3, 24) +
    Math.min(keyRisks * 2, 20);
  return Math.max(45, Math.min(99, 100 - penalty));
}

function signature(body: string): string {
  return createHmac("sha256", SECRET).update(body).digest("base64url");
}

export function signPassport(data: PassportData): { body: string; sig: string } {
  const body = Buffer.from(JSON.stringify(data)).toString("base64url");
  return { body, sig: signature(body) };
}

export function verifyPassport(
  body: string | undefined,
  sig: string | undefined,
): PassportData | null {
  if (!body || !sig) return null;

  const expected = signature(body);
  const a = Buffer.from(expected);
  const b = Buffer.from(sig);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!parsed || typeof parsed.company !== "string" || typeof parsed.id !== "string") {
      return null;
    }
    return parsed as PassportData;
  } catch {
    return null;
  }
}

export function passportId(data: Omit<PassportData, "id">): string {
  return createHash("sha256")
    .update(JSON.stringify(data) + SECRET)
    .digest("hex")
    .slice(0, 12)
    .toUpperCase();
}
