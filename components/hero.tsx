import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

const regimes = [
  {
    name: "GDPR",
    detail: "Transfers & processors",
    status: "Covered",
    tone: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10",
    dot: "bg-emerald-400",
  },
  {
    name: "EU AI Act",
    detail: "Risk classification",
    status: "2 to review",
    tone: "text-amber-300 border-amber-400/20 bg-amber-400/10",
    dot: "bg-amber-400",
  },
  {
    name: "DPDP Act",
    detail: "Notice & consent",
    status: "Covered",
    tone: "text-emerald-300 border-emerald-400/20 bg-emerald-400/10",
    dot: "bg-emerald-400",
  },
];

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:140ms]">
      <div
        aria-hidden="true"
        className="absolute -inset-10 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="surface-card relative overflow-hidden !shadow-glow">
        <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-4 py-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-rose-400/70" />
            <span className="h-2 w-2 rounded-full bg-amber-400/70" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
          </div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
            <span className="h-1.5 w-1.5 animate-pulse-soft rounded-full bg-emerald-400" />
            Compliance Scan · Live
          </div>
          <span className="text-[11px] text-slate-600">01</span>
        </div>

        <div className="p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                Master Services Agreement
              </p>
              <h3 className="mt-1.5 font-display text-lg font-semibold text-white">
                Cross-border assessment
              </h3>
            </div>
            <span className="shrink-0 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
              ANALYZED
            </span>
          </div>

          <div className="mt-5 flex items-center gap-5 rounded-xl border border-white/[0.06] bg-ink-900/70 p-4">
            <div className="relative h-20 w-20 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="score-gradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#818CF8" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="rgba(148,163,184,0.14)"
                  strokeWidth="8"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="url(#score-gradient)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray="264"
                  strokeDashoffset="21"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-2xl font-bold text-white">92</span>
                <span className="text-[9px] uppercase tracking-wider text-slate-500">
                  score
                </span>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Low cross-border risk</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                128 clauses reviewed across 3 regimes. 2 actions flagged for review.
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-2">
            {regimes.map((regime) => (
              <div
                key={regime.name}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`h-2 w-2 rounded-full ${regime.dot}`} />
                  <span className="text-xs font-semibold text-slate-200">
                    {regime.name}
                  </span>
                  <span className="hidden text-[11px] text-slate-500 sm:inline">
                    {regime.detail}
                  </span>
                </div>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${regime.tone}`}
                >
                  {regime.status}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold text-slate-300">
                Clause 8.2 · International transfers
              </span>
              <span className="shrink-0 text-[10px] font-medium text-amber-300">
                Review
              </span>
            </div>
            <div
              className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5"
              aria-hidden="true"
            >
              <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-accent-cyan to-accent-indigo" />
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
              Suggested safeguards mapped to GDPR Art. 46 and DPDP s.16.
            </p>
          </div>

          <div className="mt-4 flex items-center justify-between text-[10px] text-slate-500">
            <span>Analysis completed in 42s</span>
            <span className="font-medium text-accent">View full report →</span>
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-2 hidden animate-float items-center gap-2 rounded-xl border border-white/10 bg-ink-850/95 px-3 py-2 text-xs text-slate-200 shadow-xl backdrop-blur sm:flex">
        <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
        3 regimes, one view
      </div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-24 pt-14 sm:pt-20 lg:pb-32 lg:pt-24">
      <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-18rem] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-1/3 h-[28rem] w-[28rem] rounded-full bg-accent-indigo/10 blur-[120px]"
      />

      <div className="container-page relative grid items-center gap-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="max-w-2xl animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-xs font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Built for cross-border teams
            <span className="text-slate-600">·</span>
            Private preview
          </div>

          <h1 className="mt-7 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.6rem] lg:leading-[1.06]">
            Bridge the{" "}
            <span className="text-gradient">compliance gap</span> between South
            Asia and Europe
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            Instant AI-powered analysis of contracts, AI systems, and data
            transfers for GDPR, EU AI Act, and India’s DPDP Act.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/demo" className="btn-primary">
              Try Live Demo
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/#features" className="btn-secondary">
              Explore the platform
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/[0.06] pt-6 text-xs text-slate-400">
            {["GDPR", "EU AI Act", "India’s DPDP Act"].map((item) => (
              <span key={item} className="inline-flex items-center gap-2">
                <CheckCircle2
                  className="h-4 w-4 text-accent"
                  aria-hidden="true"
                />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div aria-label="Illustrative LexBridge compliance analysis dashboard">
          <DashboardPreview />
        </div>
      </div>
    </section>
  );
}
