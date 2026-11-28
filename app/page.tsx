import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Building2,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  FileText,
  Globe2,
  Landmark,
  Mail,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";

const features: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: FileSearch,
    title: "Contract intelligence",
    description:
      "Read every clause in context. Spot liability, indemnity, and transfer gaps before they become deal blockers.",
  },
  {
    icon: Bot,
    title: "EU AI Act readiness",
    description:
      "Classify AI systems by risk and get a plain-English map of the obligations that apply to your product.",
  },
  {
    icon: Globe2,
    title: "Cross-border transfers",
    description:
      "Check EU ↔ India data flows against GDPR and DPDP requirements, with the safeguards you need to add.",
  },
  {
    icon: ScanSearch,
    title: "Explainable risk scoring",
    description:
      "Every finding comes with a reason, a framework, and a concrete next step — not a black-box answer.",
  },
  {
    icon: ClipboardCheck,
    title: "DPDP consent & notices",
    description:
      "Validate notice language, consent flows, and processor obligations against India’s DPDP Act.",
  },
  {
    icon: FileText,
    title: "Audit-ready reports",
    description:
      "Export prioritized action plans and evidence packs your counsel, partners, and investors can use.",
  },
];

const audiences: {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  accent: "cyan" | "indigo";
}[] = [
  {
    icon: Building2,
    eyebrow: "For South Asian companies",
    title: "Grow into Europe without legal guesswork",
    description:
      "SaaS products, IT services firms, and global capability centres can ship to European customers with compliance built in from day one.",
    points: [
      "Review customer contracts and DPAs in minutes",
      "Understand GDPR and EU AI Act obligations early",
      "Show enterprise buyers a credible compliance posture",
    ],
    accent: "cyan",
  },
  {
    icon: Landmark,
    eyebrow: "For European companies",
    title: "Work with Indian partners with confidence",
    description:
      "Enterprises and vendors can assess Indian suppliers, data flows, and AI systems against the rules that matter on both sides.",
    points: [
      "Assess vendors and processors before onboarding",
      "Map EU ↔ India transfers and required safeguards",
      "Track DPDP readiness across your delivery teams",
    ],
    accent: "indigo",
  },
];

const regimes = [
  {
    name: "GDPR",
    detail: "Transfers & processors",
    status: "Covered",
    dot: "bg-emerald-400",
    tone: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  },
  {
    name: "EU AI Act",
    detail: "Risk classification",
    status: "2 to review",
    dot: "bg-amber-400",
    tone: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  },
  {
    name: "DPDP Act",
    detail: "Notice & consent",
    status: "Covered",
    dot: "bg-emerald-400",
    tone: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  },
];

const steps = [
  {
    number: "01",
    title: "Upload or connect",
    description:
      "Paste a contract, privacy policy, or AI system description into the demo — no setup or legal jargon required.",
  },
  {
    number: "02",
    title: "AI maps the gap",
    description:
      "LexBridge cross-references GDPR, the EU AI Act, and the DPDP Act, then flags risks in plain English with citations.",
  },
  {
    number: "03",
    title: "Act with confidence",
    description:
      "Get a prioritized action plan and an audit-ready report you can share with legal, product, and investors.",
  },
];

const proofPoints = [
  { value: "3", label: "regulatory regimes in one view" },
  { value: "< 60s", label: "from document to structured report" },
  { value: "1", label: "clear action plan for every finding" },
];

function DashboardPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] animate-fade-up [animation-delay:140ms]">
      <div
        aria-hidden="true"
        className="absolute -inset-10 rounded-full bg-accent/10 blur-3xl"
      />

      <div className="surface-card relative overflow-hidden !shadow-glow">
        <div
          aria-hidden="true"
          className="scan-line pointer-events-none absolute inset-x-0 z-20 h-px bg-gradient-to-r from-transparent via-accent to-transparent"
        />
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
                  <linearGradient id="lexbridge-score" x1="0" y1="0" x2="1" y2="1">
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
                  className="score-ring"
                  stroke="url(#lexbridge-score)"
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
                  <span className="text-xs font-semibold text-slate-200">{regime.name}</span>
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
              <span className="shrink-0 text-[10px] font-medium text-amber-300">Review</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/5" aria-hidden="true">
              <div className="bar-grow h-full w-3/4 rounded-full bg-gradient-to-r from-accent-cyan to-accent-indigo" />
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

      <Link
        href="/about#contact"
        className="glass-pill animate-float-slow absolute -bottom-16 right-2 hidden text-[11px] text-slate-200 transition-colors hover:text-white lg:inline-flex [animation-delay:1.2s]"
      >
        <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        Talk to the developer
      </Link>
    </div>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-ink-950 font-sans">
      <Navbar />

      <main>
        <section className="relative overflow-hidden pb-20 pt-14 sm:pt-20 lg:pb-28 lg:pt-24">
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
              <span className="glass-pill flex-wrap text-xs text-accent">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Public Beta
                <span className="text-slate-600">·</span>
                A product by Imagiverse IT
              </span>

              <h1 className="mt-7 font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.6rem] lg:leading-[1.06]">
                Bridge the <span className="text-gradient">compliance gap</span> between
                South Asia and Europe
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
                    <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div aria-label="Illustrative LexBridge compliance analysis dashboard">
              <DashboardPreview />
            </div>
          </div>

          <div className="container-page relative mt-16">
            <div className="glass-panel grid gap-5 p-5 sm:grid-cols-3 sm:gap-4 sm:p-6">
              {proofPoints.map((point) => (
                <div key={point.label} className="flex items-baseline gap-3">
                  <span className="font-display text-2xl font-bold text-white">
                    {point.value}
                  </span>
                  <span className="text-xs leading-snug text-slate-500">{point.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="relative border-y border-white/[0.06] bg-ink-900/50 py-4">
          <div className="container-page flex items-center gap-5">
            <span className="hidden shrink-0 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500 sm:inline">
              In the beta
            </span>
            <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]">
              <div className="marquee-track flex w-max items-center gap-6">
                {[0, 1].map((copy) => (
                  <div key={copy} className="flex items-center gap-6" aria-hidden={copy === 1}>
                    {[
                      "3 regimes, one workspace",
                      "Cross-document contradiction detection",
                      "Signed Compliance Passports",
                      "Ask LexBridge anything",
                      "Scanned PDF & image OCR",
                      "Public beta · Free to try",
                    ].map((item) => (
                      <span key={item} className="inline-flex items-center gap-2 whitespace-nowrap text-xs text-slate-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                        {item}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <section
          id="features"
          className="section-pad scroll-mt-24 border-t border-white/[0.05] bg-ink-900/40"
        >
          <div className="container-page">
            <div className="reveal mx-auto max-w-2xl text-center">
              <span className="eyebrow">What you get</span>
              <h2 className="heading-2 mt-4">
                One copilot for every cross-border compliance question
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                From the first contract review to the final audit trail, LexBridge
                turns fragmented regulations into clear next steps.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(({ icon: Icon, title, description }, index) => (
                <article
                  key={title}
                  className="surface-card float-card group p-6"
                  style={{ animationDelay: `${index * 350}ms` }}
                >
                  <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent transition-colors group-hover:bg-accent/15">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="audience" className="section-pad scroll-mt-24 border-t border-white/[0.05]">
          <div className="container-page">
            <div className="reveal mx-auto max-w-2xl text-center">
              <span className="eyebrow">Who it&apos;s for</span>
              <h2 className="heading-2 mt-4">Built for both sides of the bridge</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                Compliance is a shared problem. LexBridge gives each team the same
                clear view of the risks and the work ahead.
              </p>
            </div>

            <div className="mt-12 grid gap-5 lg:grid-cols-2">
              {audiences.map(({ icon: Icon, eyebrow, title, description, points, accent }, index) => (
                <article
                  key={eyebrow}
                  className="surface-card float-card relative overflow-hidden p-7 sm:p-8"
                  style={{ animationDelay: `${index * 700}ms` }}
                >
                  <div
                    aria-hidden="true"
                    className={`absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl ${
                      accent === "cyan" ? "bg-accent/10" : "bg-accent-indigo/10"
                    }`}
                  />
                  <div className="relative">
                    <div
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                        accent === "cyan"
                          ? "border-accent/20 bg-accent/10 text-accent"
                          : "border-accent-indigo/20 bg-accent-indigo/10 text-accent-indigo"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                      {eyebrow}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white">{title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-400">{description}</p>

                    <ul className="mt-6 space-y-3">
                      {points.map((point) => (
                        <li key={point} className="flex items-start gap-3 text-sm text-slate-300">
                          <span
                            className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                              accent === "cyan"
                                ? "bg-accent/15 text-accent"
                                : "bg-accent-indigo/15 text-accent-indigo"
                            }`}
                          >
                            <Check className="h-3 w-3" aria-hidden="true" />
                          </span>
                          {point}
                        </li>
                      ))}
                    </ul>

                    <Link
                      href="/demo"
                      className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-white"
                    >
                      See it in action
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="section-pad scroll-mt-24 border-t border-white/[0.05] bg-ink-900/40"
        >
          <div className="container-page">
            <div className="reveal mx-auto max-w-2xl text-center">
              <span className="eyebrow">How it works</span>
              <h2 className="heading-2 mt-4">From document to decision in three steps</h2>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                A workflow your whole team can follow — no specialist training, no
                weeks of manual review.
              </p>
            </div>

            <div className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
              <div
                aria-hidden="true"
                className="absolute left-16 right-16 top-7 hidden h-px bg-gradient-to-r from-accent/10 via-accent/40 to-accent/10 md:block"
              />
              {steps.map((step) => (
                <div key={step.number} className="relative text-center md:text-left">
                  <div className="relative z-10 mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-ink-850 font-display text-sm font-bold text-accent shadow-[0_0_35px_-12px_rgba(56,189,248,0.8)] md:mx-0">
                    {step.number}
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold text-white">{step.title}</h3>
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-400 md:mx-0">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/[0.05] pb-24 pt-20 sm:pb-28">
          <div className="container-page">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-accent-cyan/30 via-accent-indigo/20 to-accent/10 p-px">
              <div className="relative overflow-hidden rounded-[23px] bg-ink-900 px-6 py-14 text-center sm:px-12 sm:py-16">
                <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0 opacity-60" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-full h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
                />
                <div className="relative mx-auto max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    Public Beta · A product by Imagiverse IT
                  </span>
                  <h2 className="heading-2 mt-5">
                    Compliance shouldn&apos;t slow down your next market
                  </h2>
                  <p className="mt-4 text-base leading-relaxed text-slate-400">
                    See how LexBridge turns two complex regulatory regimes into one
                    clear path forward.
                  </p>
                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link href="/demo" className="btn-primary">
                      Try Live Demo
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link href="/pricing" className="btn-secondary">
                      View pricing
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
