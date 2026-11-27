"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lightbulb,
  ListChecks,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type Finding = { title: string; detail: string; framework: string };
type Clause = { title: string; text: string };
type RiskLevel = "Low" | "Medium" | "High";
type Report = {
  riskLevel: RiskLevel;
  summary: string;
  keyRisks: Finding[];
  missingClauses: Finding[];
  recommendedActions: string[];
  suggestedClauses: Clause[];
};

const samples = [
  {
    label: "Sample contract",
    text:
      "The Controller may transfer personal data of EU data subjects to its affiliates in India for processing. The Processor shall implement appropriate technical measures. The Data Principal may submit requests to the support team. The Agreement does not specify retention periods, sub-processor approval, or breach notification timelines. AI-assisted screening may be used to evaluate user requests.",
  },
  {
    label: "Sample AI system",
    text:
      "We build an AI resume-screening tool used by recruiters in the EU and India. It scores candidates automatically using historical hiring data and produces a ranking without human review. Applicants are not told that AI is used. Model training data is retained indefinitely and includes special category data. No risk management process or technical documentation exists.",
  },
];

const riskStyles: Record<RiskLevel, string> = {
  Low: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  Medium: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  High: "border-rose-400/25 bg-rose-400/10 text-rose-300",
};

const riskDots: Record<RiskLevel, string> = {
  Low: "bg-emerald-400",
  Medium: "bg-amber-400",
  High: "bg-rose-400",
};

function FindingList({ items, empty }: { items: Finding[]; empty: string }) {
  if (items.length === 0) {
    return <p className="text-sm text-slate-500">{empty}</p>;
  }

  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li
          key={`${item.title}-${index}`}
          className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-semibold leading-snug text-white">{item.title}</p>
            <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-400">
              {item.framework}
            </span>
          </div>
          {item.detail && (
            <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{item.detail}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function ResultCard({
  icon: Icon,
  title,
  count,
  children,
}: {
  icon: typeof ShieldCheck;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-card p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <h3 className="font-display text-base font-semibold text-white">{title}</h3>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-400">
          {count}
        </span>
      </div>
      {children}
    </section>
  );
}

export function ComplianceDemo() {
  const [text, setText] = useState("");
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function analyze() {
    if (loading || text.trim().length < 40) return;

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });

      const data = (await response.json()) as {
        report?: Report;
        error?: string;
      };

      if (!response.ok || !data.report) {
        throw new Error(data.error || "The analysis could not be completed.");
      }

      setReport(data.report);
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setText("");
    setReport(null);
    setError("");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <span className="rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 font-medium text-accent">
          This is a live investor preview powered by Groq
        </span>
        {["GDPR", "EU AI Act", "India’s DPDP Act"].map((framework) => (
          <span
            key={framework}
            className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5"
          >
            {framework}
          </span>
        ))}
      </div>

      <section className="surface-card p-5 sm:p-7">
        <label
          htmlFor="compliance-document"
          className="text-sm font-semibold text-white"
        >
          Document to analyze
        </label>
        <p className="mt-1 text-xs text-slate-500">
          Paste a contract, privacy policy, or AI system description.
        </p>

        <textarea
          id="compliance-document"
          value={text}
          onChange={(event) => setText(event.target.value.slice(0, 20_000))}
          rows={11}
          spellCheck={false}
          placeholder="Paste your document here…"
          className="mt-4 w-full resize-y rounded-xl border border-white/10 bg-ink-900/80 p-4 text-sm leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/15"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500">Try a sample:</span>
            {samples.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setText(sample.text);
                  setReport(null);
                  setError("");
                }}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-accent/30 hover:text-white"
              >
                {sample.label}
              </button>
            ))}
          </div>
          <span className="text-[11px] tabular-nums text-slate-500">
            {text.length.toLocaleString()} / 20,000 characters
          </span>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
          <p className="text-[11px] text-slate-500">
            AI-generated analysis for preview purposes. Not legal advice.
          </p>
          <button
            type="button"
            onClick={analyze}
            disabled={loading || text.trim().length < 40}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? "Analyzing…" : "Analyze Compliance"}
          </button>
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] p-5"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-rose-200">Analysis failed</p>
              <p className="mt-1 text-sm text-rose-200/80">{error}</p>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="surface-card p-6" aria-live="polite">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
            <p className="text-sm font-medium text-white">
              Reading your document and mapping it across three regimes…
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {["GDPR", "EU AI Act", "India’s DPDP Act"].map((framework, index) => (
              <span
                key={framework}
                className="animate-pulse-soft rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-medium text-accent"
                style={{ animationDelay: `${index * 300}ms` }}
              >
                {framework}
              </span>
            ))}
          </div>
        </div>
      )}

      {report && (
        <div className="animate-fade-up space-y-6" aria-live="polite">
          <section className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="eyebrow">Analysis complete</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                Your compliance report
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">Overall risk</span>
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${riskStyles[report.riskLevel]}`}
              >
                <span className={`h-2 w-2 rounded-full ${riskDots[report.riskLevel]}`} />
                {report.riskLevel}
              </span>
            </div>
          </section>

          <section className="rounded-2xl border border-accent/15 bg-accent/[0.04] p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <h3 className="text-sm font-semibold text-white">Executive summary</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{report.summary}</p>
              </div>
            </div>
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <ResultCard
              icon={AlertTriangle}
              title="Key Risks"
              count={report.keyRisks.length}
            >
              <FindingList
                items={report.keyRisks}
                empty="No specific risks were identified in the provided text."
              />
            </ResultCard>

            <ResultCard
              icon={FileText}
              title="Missing Clauses & Gaps"
              count={report.missingClauses.length}
            >
              <FindingList
                items={report.missingClauses}
                empty="No obvious gaps were identified in the provided text."
              />
            </ResultCard>

            <ResultCard
              icon={ListChecks}
              title="Recommended Actions"
              count={report.recommendedActions.length}
            >
              {report.recommendedActions.length === 0 ? (
                <p className="text-sm text-slate-500">No actions suggested.</p>
              ) : (
                <ul className="space-y-3">
                  {report.recommendedActions.map((action, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                        aria-hidden="true"
                      />
                      {action}
                    </li>
                  ))}
                </ul>
              )}
            </ResultCard>

            <ResultCard
              icon={Lightbulb}
              title="Suggested Clause Examples"
              count={report.suggestedClauses.length}
            >
              {report.suggestedClauses.length === 0 ? (
                <p className="text-sm text-slate-500">No clause examples suggested.</p>
              ) : (
                <ul className="space-y-3">
                  {report.suggestedClauses.map((clause, index) => (
                    <li
                      key={`${clause.title}-${index}`}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                    >
                      <p className="text-sm font-semibold text-white">{clause.title}</p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {clause.text}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </ResultCard>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <p className="text-[11px] text-slate-500">
              Powered by Groq · Built by Imagiverse IT · Not legal advice
            </p>
            <button
              type="button"
              onClick={reset}
              className="btn-secondary !px-4 !py-2.5"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Analyze another document
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
