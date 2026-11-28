"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Link2,
  Loader2,
  Paperclip,
  Sparkles,
  X,
} from "lucide-react";
import { ACCEPTED_FILES, extractFileText } from "@/lib/read-file";

type Conflict = {
  title: string;
  documentA: string;
  documentB: string;
  detail: string;
  framework: string;
  severity: "Low" | "Medium" | "High";
};
type Alignment = { topic: string; detail: string };
type Result = {
  consistency: "Consistent" | "Minor conflicts" | "Major conflicts";
  summary: string;
  conflicts: Conflict[];
  alignments: Alignment[];
  actions: string[];
};

const SLOT_LABELS = ["Contract", "Privacy policy", "AI system description"];

const severityStyles: Record<string, string> = {
  High: "border-rose-400/25 bg-rose-400/10 text-rose-300",
  Medium: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  Low: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
};

export function ConsistencyChecker() {
  const [docs, setDocs] = useState(
    SLOT_LABELS.map((label) => ({ label, text: "", fileName: "" })),
  );
  const [fileError, setFileError] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const fileInputs = useRef<(HTMLInputElement | null)[]>([]);

  function update(index: number, patch: { text?: string; fileName?: string }) {
    setDocs((current) =>
      current.map((doc, i) => (i === index ? { ...doc, ...patch } : doc)),
    );
    setResult(null);
    setError("");
  }

  async function handleFile(index: number, file: File | undefined) {
    if (!file) return;
    setFileError("");
    if (file.size > 5 * 1024 * 1024) {
      setFileError("That file is larger than 5 MB. Please use a smaller file.");
      return;
    }
    try {
      const text = (await extractFileText(file)).trim();
      if (text.length < 40) {
        setFileError("No readable text was found in that file.");
        return;
      }
      update(index, { text: text.slice(0, 15_000), fileName: file.name });
    } catch {
      setFileError("We couldn't read that file. Try pasting the text instead.");
    }
  }

  async function check() {
    const usable = docs.filter((doc) => doc.text.trim().length >= 40);
    if (usable.length < 2) {
      setError("Please add text or a file to at least two documents.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/consistency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documents: usable.map((doc) => ({ label: doc.label, text: doc.text.trim() })),
        }),
      });
      const data = (await response.json()) as { result?: Result; error?: string };
      if (!response.ok || !data.result) {
        throw new Error(data.error || "The consistency check could not be completed.");
      }
      setResult(data.result);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <span className="rounded-full border border-accent-indigo/25 bg-accent-indigo/10 px-3 py-1.5 font-medium text-accent-indigo">
          Exclusive beta tool · Cross-document intelligence
        </span>
        <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
          Contract ↔ Policy ↔ AI system
        </span>
      </div>

      <section className="surface-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Add your documents
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Fill at least two. We compare them against each other, not just in isolation.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-400">
            <Link2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Contradiction detection
          </span>
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-3">
          {docs.map((doc, index) => (
            <div key={doc.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`consistency-doc-${index}`}
                  className="text-xs font-semibold text-white"
                >
                  {doc.label}
                </label>
                <button
                  type="button"
                  onClick={() => fileInputs.current[index]?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1 text-[10px] font-medium text-slate-400 transition-colors hover:border-accent/30 hover:text-white"
                >
                  <Paperclip className="h-3 w-3" aria-hidden="true" />
                  Attach
                </button>
                <input
                  ref={(element) => {
                    fileInputs.current[index] = element;
                  }}
                  type="file"
                  accept={ACCEPTED_FILES}
                  className="hidden"
                  onChange={(event) => {
                    void handleFile(index, event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </div>

              {doc.fileName && (
                <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-accent/10 px-2 py-1 text-[10px] text-accent">
                  <FileText className="h-3 w-3" aria-hidden="true" />
                  <span className="max-w-[150px] truncate">{doc.fileName}</span>
                  <button
                    type="button"
                    onClick={() => update(index, { fileName: "", text: "" })}
                    aria-label={`Remove ${doc.label}`}
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </p>
              )}

              <textarea
                id={`consistency-doc-${index}`}
                value={doc.text}
                onChange={(event) => update(index, { text: event.target.value.slice(0, 15_000) })}
                rows={9}
                spellCheck={false}
                placeholder={`Paste the ${doc.label.toLowerCase()} here…`}
                className="mt-3 w-full resize-y rounded-lg border border-white/10 bg-ink-900/80 p-3 text-xs leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none"
              />
            </div>
          ))}
        </div>

        {fileError && <p role="alert" className="mt-4 text-xs text-rose-300">{fileError}</p>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
          <p className="text-[11px] text-slate-500">
            Contradictions are where regulators and enterprise buyers look first.
          </p>
          <button
            type="button"
            onClick={check}
            disabled={loading}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? "Comparing documents…" : "Check Consistency"}
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-2xl border border-rose-400/25 bg-rose-400/[0.07] p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
            <p className="text-sm text-rose-200/80">{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="surface-card p-6" aria-live="polite">
          <div className="flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-accent" aria-hidden="true" />
            <p className="text-sm font-medium text-white">
              Reading each document and cross-checking the commitments they make…
            </p>
          </div>
        </div>
      )}

      {result && (
        <div className="animate-fade-up space-y-6" aria-live="polite">
          <section className="surface-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="eyebrow">Consistency report</p>
              <h2 className="mt-2 font-display text-2xl font-semibold text-white">
                Where your documents disagree
              </h2>
            </div>
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${severityStyles[result.consistency] ?? severityStyles.High}`}
            >
              {result.consistency === "Consistent" ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              )}
              {result.consistency}
            </span>
          </section>

          <section className="rounded-2xl border border-accent/15 bg-accent/[0.04] p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-white">Executive summary</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{result.summary}</p>
          </section>

          <section className="surface-card p-5 sm:p-6">
            <h3 className="font-display text-base font-semibold text-white">
              Conflicts found
              <span className="ml-2 text-xs font-normal text-slate-500">
                {result.conflicts.length}
              </span>
            </h3>
            {result.conflicts.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                No contradictions were found in the supplied documents.
              </p>
            ) : (
              <ul className="mt-5 space-y-4">
                {result.conflicts.map((conflict, index) => (
                  <li
                    key={`${conflict.title}-${index}`}
                    className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${severityStyles[conflict.severity] ?? severityStyles.Medium}`}
                      >
                        {conflict.severity}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] text-slate-400">
                        {conflict.framework}
                      </span>
                    </div>
                    <p className="mt-3 text-sm font-semibold text-white">{conflict.title}</p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-400">{conflict.detail}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-slate-500">
                      <span className="rounded-md border border-white/10 px-2 py-1">
                        {conflict.documentA}
                      </span>
                      <span className="text-accent">vs</span>
                      <span className="rounded-md border border-white/10 px-2 py-1">
                        {conflict.documentB}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="grid gap-4 lg:grid-cols-2">
            <section className="surface-card p-5 sm:p-6">
              <h3 className="font-display text-base font-semibold text-white">
                What already aligns
              </h3>
              {result.alignments.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No clear alignments reported.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {result.alignments.map((item, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm text-slate-300">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                      <div>
                        <span className="font-medium text-white">{item.topic}</span>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">{item.detail}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="surface-card p-5 sm:p-6">
              <h3 className="font-display text-base font-semibold text-white">
                Fix it first
              </h3>
              {result.actions.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">No actions suggested.</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {result.actions.map((action, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {action}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <p className="text-[11px] text-slate-500">
              A product by Imagiverse IT · Not legal advice
            </p>
            <a href="/passport" className="btn-secondary !px-4 !py-2.5">
              Create a Compliance Passport
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
