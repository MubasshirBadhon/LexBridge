"use client";

import { useRef, useState } from "react";
import JSZip from "jszip";
import { extractText, getDocumentProxy } from "unpdf";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Lightbulb,
  ListChecks,
  Loader2,
  Paperclip,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";

type Finding = { title: string; detail: string; framework: string };
type Gap = { framework: string; title: string; detail: string };
type Clause = { title: string; text: string };
type RiskLevel = "Low" | "Medium" | "High";
type Report = {
  riskLevel: RiskLevel;
  summary: string;
  keyRisks: Finding[];
  complianceGaps: Gap[];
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
  {
    label: "Sample privacy policy",
    text:
      "We collect names, emails, and location data to provide our services. We may share data with partner companies for marketing. Users may request deletion by writing to us. We keep data as long as needed. We do not use cookies. Our services are available in the European Union and India. We may transfer data to our offices outside the user's country.",
  },
];

const frameworks = ["GDPR", "EU AI Act", "DPDP Act"] as const;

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

const frameworkStyles: Record<string, string> = {
  GDPR: "border-accent/20 bg-accent/10 text-accent",
  "EU AI Act": "border-accent-indigo/25 bg-accent-indigo/10 text-accent-indigo",
  "DPDP Act": "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  General: "border-white/10 bg-white/[0.04] text-slate-400",
};

async function readFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();

  if (extension === "pdf") {
    const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
    const { text } = await extractText(pdf, { mergePages: true });
    return Array.isArray(text) ? text.join("\n\n") : text;
  }

  if (extension === "docx") {
    const zip = await JSZip.loadAsync(file);
    const xml = await zip.file("word/document.xml")?.async("string");
    if (!xml) throw new Error("No readable text was found in this document.");
    const parsed = new DOMParser().parseFromString(xml, "application/xml");
    return Array.from(parsed.getElementsByTagName("w:p"))
      .map((paragraph) =>
        Array.from(paragraph.getElementsByTagName("w:t"))
          .map((node) => node.textContent ?? "")
          .join(""),
      )
      .join("\n");
  }

  return file.text();
}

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
            <span
              className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium ${frameworkStyles[item.framework] ?? frameworkStyles.General}`}
            >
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
  const [fileError, setFileError] = useState("");
  const [fileName, setFileName] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setFileError("");

    if (file.size > 5 * 1024 * 1024) {
      setFileError("That file is larger than 5 MB. Please use a smaller file.");
      return;
    }

    try {
      const content = (await readFile(file)).trim();
      if (content.length < 40) {
        setFileError("No readable text was found. Try a text-based PDF, DOCX, or TXT file.");
        return;
      }
      setText(content.slice(0, 20_000));
      setFileName(file.name);
      setReport(null);
      setError("");
    } catch {
      setFileError("We couldn't read that file. Try pasting the text instead.");
    }
  }

  function clearText() {
    setText("");
    setFileName("");
    setFileError("");
    setReport(null);
    setError("");
  }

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

      const data = (await response.json()) as { report?: Report; error?: string };
      if (!response.ok || !data.report) {
        throw new Error(data.error || "The analysis could not be completed.");
      }
      setReport(data.report);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    clearText();
  }

  const gapGroups = [...frameworks, "General" as const];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <span className="rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 font-medium text-accent">
          Live investor preview · A product by Imagiverse IT
        </span>
        {frameworks.map((framework) => (
          <span
            key={framework}
            className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5"
          >
            {framework === "DPDP Act" ? "India’s DPDP Act" : framework}
          </span>
        ))}
      </div>

      <section className="surface-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <label htmlFor="compliance-document" className="text-sm font-semibold text-white">
              Document to analyze
            </label>
            <p className="mt-1 text-xs text-slate-500">
              Type, paste, or attach a file — you can edit the text freely.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Private analysis workspace
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="btn-secondary !px-3 !py-2 !text-xs"
          >
            <Paperclip className="h-4 w-4" aria-hidden="true" />
            Attach file
          </button>
          <span className="text-[11px] text-slate-500">
            PDF, DOCX, TXT, MD, CSV or JSON · up to 5 MB
          </span>
          <input
            ref={fileInput}
            type="file"
            accept=".pdf,.docx,.txt,.md,.markdown,.csv,.json,.log,.yaml,.yml"
            className="hidden"
            onChange={(event) => {
              void handleFile(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>

        {fileName && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-xs text-accent">
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            {fileName}
            <button
              type="button"
              onClick={() => {
                setFileName("");
                setText("");
                setFileError("");
              }}
              aria-label="Remove attached file"
              className="text-accent/70 transition-colors hover:text-white"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {fileError && (
          <p role="alert" className="mt-3 text-xs text-rose-300">
            {fileError}
          </p>
        )}

        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            void handleFile(event.dataTransfer.files?.[0]);
          }}
          className={`mt-4 rounded-xl transition ${dragging ? "ring-2 ring-accent/40" : ""}`}
        >
          <textarea
            id="compliance-document"
            value={text}
            onChange={(event) => setText(event.target.value.slice(0, 20_000))}
            rows={12}
            spellCheck={false}
            placeholder="Paste your document here, or drop a file onto this box…"
            className="w-full resize-y rounded-xl border border-white/10 bg-ink-900/80 p-4 text-sm leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none focus:ring-2 focus:ring-accent/15"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500">Try a sample:</span>
            {samples.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setText(sample.text);
                  setFileName("");
                  setFileError("");
                  setReport(null);
                  setError("");
                }}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] font-medium text-slate-300 transition-colors hover:border-accent/30 hover:text-white"
              >
                {sample.label}
              </button>
            ))}
            <button
              type="button"
              onClick={clearText}
              className="rounded-lg px-2 py-1.5 text-[11px] font-medium text-slate-500 transition-colors hover:text-white"
            >
              Clear
            </button>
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
        <div role="alert" className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] p-5">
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
            {frameworks.map((framework, index) => (
              <span
                key={framework}
                className="animate-pulse-soft rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-medium text-accent"
                style={{ animationDelay: `${index * 300}ms` }}
              >
                {framework}
              </span>
            ))}
          </div>
          <div className="mt-5 space-y-2" aria-hidden="true">
            <div className="h-2 w-4/5 animate-pulse rounded-full bg-white/[0.06]" />
            <div className="h-2 w-3/5 animate-pulse rounded-full bg-white/[0.05]" />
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
            <ResultCard icon={AlertTriangle} title="Key Risks" count={report.keyRisks.length}>
              <FindingList
                items={report.keyRisks}
                empty="No specific risks were identified in the provided text."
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
          </div>

          <section className="surface-card p-5 sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="font-display text-base font-semibold text-white">
                  Compliance Gaps
                </h3>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-semibold text-slate-400">
                {report.complianceGaps.length}
              </span>
            </div>

            {report.complianceGaps.length === 0 ? (
              <p className="text-sm text-slate-500">No obvious gaps were identified.</p>
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {gapGroups.map((framework) => {
                  const gaps = report.complianceGaps.filter((gap) => gap.framework === framework);
                  if (gaps.length === 0) return null;

                  return (
                    <div key={framework} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${frameworkStyles[framework] ?? frameworkStyles.General}`}
                        >
                          {framework === "DPDP Act" ? "India’s DPDP Act" : framework}
                        </span>
                        <span className="text-[10px] text-slate-500">{gaps.length}</span>
                      </div>
                      <ul className="mt-4 space-y-3">
                        {gaps.map((gap, index) => (
                          <li key={`${gap.title}-${index}`}>
                            <p className="text-sm font-medium leading-snug text-white">{gap.title}</p>
                            {gap.detail && (
                              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                                {gap.detail}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <ResultCard icon={Lightbulb} title="Suggested Clauses" count={report.suggestedClauses.length}>
            {report.suggestedClauses.length === 0 ? (
              <p className="text-sm text-slate-500">No clause examples suggested.</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {report.suggestedClauses.map((clause, index) => (
                  <li
                    key={`${clause.title}-${index}`}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5"
                  >
                    <p className="text-sm font-semibold text-white">{clause.title}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-400">{clause.text}</p>
                  </li>
                ))}
              </ul>
            )}
          </ResultCard>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <p className="text-[11px] text-slate-500">
              A product by Imagiverse IT · Not legal advice
            </p>
            <button type="button" onClick={reset} className="btn-secondary !px-4 !py-2.5">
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
