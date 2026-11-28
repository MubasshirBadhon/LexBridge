import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BadgeCheck, Globe2, ShieldAlert, ShieldCheck } from "lucide-react";
import { Brand } from "@/components/brand";
import { verifyPassport } from "@/lib/passport";

export const metadata: Metadata = {
  title: "Verified Compliance Passport | LexBridge",
  description: "A signed LexBridge compliance credential by Imagiverse IT.",
  robots: { index: false, follow: false },
};

function InvalidPassport() {
  return (
    <div className="container-page flex min-h-screen items-center justify-center py-20">
      <div className="surface-card max-w-lg p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-300" aria-hidden="true" />
        <h1 className="mt-5 font-display text-2xl font-semibold text-white">
          This passport could not be verified
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          The link may be incomplete, altered, or created with a different signing key.
          Ask the issuer for a fresh verification link.
        </p>
        <Link href="/passport" className="btn-secondary mt-7">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Go to passport issuer
        </Link>
      </div>
    </div>
  );
}

export default async function PassportViewPage({
  searchParams,
}: {
  searchParams: Promise<{ d?: string; s?: string }>;
}) {
  const params = await searchParams;
  const data = verifyPassport(params.d, params.s);

  if (!data) {
    return (
      <main className="min-h-screen bg-ink-950 font-sans">
        <InvalidPassport />
      </main>
    );
  }

  const issued = new Date(data.issuedAt).toLocaleDateString("en-GB", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-950 px-5 py-14 font-sans">
      <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-24rem] h-[40rem] w-[40rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[130px]"
      />

      <div className="relative w-full max-w-3xl">
        <div className="rounded-3xl bg-gradient-to-r from-accent-cyan/40 via-accent-indigo/25 to-accent/20 p-px">
          <div className="overflow-hidden rounded-[23px] bg-ink-900 px-6 py-9 sm:px-12 sm:py-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Brand />
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                Signature verified
              </span>
            </div>

            <div className="mt-10 flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="eyebrow">Compliance Passport</p>
                <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
                  {data.company}
                </h1>
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-400">
                  <Globe2 className="h-4 w-4 text-accent" aria-hidden="true" />
                  {data.corridor}
                </p>
                {data.website && (
                  <p className="mt-1 break-all text-xs text-slate-500">{data.website}</p>
                )}
              </div>

              <div className="relative h-28 w-28 shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <defs>
                    <linearGradient id="passport-score" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#22D3EE" />
                      <stop offset="100%" stopColor="#818CF8" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="7" />
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="url(#passport-score)"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray="264"
                    strokeDashoffset={264 - (264 * data.score) / 100}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-3xl font-bold text-white">{data.score}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-500">score</span>
                </div>
              </div>
            </div>

            <div className="mt-9 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-semibold text-white">Compliance posture</h2>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                    data.riskLevel === "High"
                      ? "border-rose-400/25 bg-rose-400/10 text-rose-300"
                      : data.riskLevel === "Medium"
                        ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                        : "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                  }`}
                >
                  {data.riskLevel} risk
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">{data.summary}</p>
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-2xl font-bold text-white">{data.keyRisks}</p>
                <p className="text-[11px] text-slate-500">Key risks reviewed</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-2xl font-bold text-white">{data.gaps}</p>
                <p className="text-[11px] text-slate-500">Gaps identified</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className="text-2xl font-bold text-white">{data.frameworks.length}</p>
                <p className="text-[11px] text-slate-500">Regimes covered</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {data.frameworks.map((framework) => (
                <span
                  key={framework}
                  className="rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-medium text-accent"
                >
                  {framework}
                </span>
              ))}
            </div>

            <div className="mt-9 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-mono text-slate-400">ID: {data.id}</p>
                <p>Issued {issued} · Beta verification</p>
              </div>
              <p className="max-w-sm sm:text-right">
                A product by Imagiverse IT · AI-generated, not legal advice
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-xs text-slate-500">
          <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Verify this credential by checking the signature in the link.</span>
          <Link href="/" className="text-accent hover:underline">
            LexBridge
          </Link>
        </div>
      </div>
    </main>
  );
}
