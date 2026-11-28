"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Check,
  Copy,
  ExternalLink,
  Fingerprint,
  Loader2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

type SavedReport = {
  id: string;
  date: string;
  preview: string;
  report: {
    summary: string;
    riskLevel: string;
    keyRisks: unknown[];
    complianceGaps: unknown[];
  };
};

export function PassportGenerator() {
  const [history, setHistory] = useState<SavedReport[]>([]);
  const [selected, setSelected] = useState("manual");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [corridor, setCorridor] = useState("India → European Union");
  const [riskLevel, setRiskLevel] = useState("Medium");
  const [summary, setSummary] = useState(
    "Cross-border compliance posture reviewed with LexBridge across GDPR, the EU AI Act, and India’s DPDP Act.",
  );
  const [url, setUrl] = useState("");
  const [passportId, setPassportId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("lexbridge_beta_history");
      const entries = raw ? (JSON.parse(raw) as SavedReport[]) : [];
      setHistory(entries.slice(0, 10));
      if (entries.length > 0) setSelected(entries[0].id);
    } catch {
      // Ignore storage errors.
    }
  }, []);

  const active = history.find((entry) => entry.id === selected);

  async function generate() {
    setError("");
    setUrl("");
    setLoading(true);

    const report = active
      ? active.report
      : {
          summary,
          riskLevel,
          keyRisks: [],
          complianceGaps: [],
        };

    try {
      const response = await fetch("/api/passport", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company, website, corridor, report }),
      });
      const data = (await response.json()) as {
        url?: string;
        id?: string;
        error?: string;
      };
      if (!response.ok || !data.url) {
        throw new Error(data.error || "The passport could not be generated.");
      }
      setUrl(data.url);
      setPassportId(data.id ?? "");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function copyLink() {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none";

  return (
    <div className="space-y-6">
      <section className="surface-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Issue a Compliance Passport
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              A signed, shareable credential your EU buyers and investors can verify.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/[0.07] px-2.5 py-1 text-[10px] font-medium text-accent">
            <Fingerprint className="h-3.5 w-3.5" aria-hidden="true" />
            Signed credential
          </span>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="passport-company" className="text-xs font-medium text-slate-300">
              Company name
            </label>
            <input
              id="passport-company"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              placeholder="e.g. Acme Technologies Pvt Ltd"
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="passport-website" className="text-xs font-medium text-slate-300">
              Website (optional)
            </label>
            <input
              id="passport-website"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              placeholder="https://yourcompany.com"
              className={`mt-2 ${inputClass}`}
            />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="passport-corridor" className="text-xs font-medium text-slate-300">
            Trade corridor
          </label>
          <input
            id="passport-corridor"
            value={corridor}
            onChange={(event) => setCorridor(event.target.value)}
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div className="mt-6">
          <p className="text-xs font-medium text-slate-300">Source of analysis</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelected("manual")}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                selected === "manual"
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-white/10 text-slate-400 hover:text-white"
              }`}
            >
              Manual entry
            </button>
            {history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setSelected(entry.id)}
                className={`max-w-[220px] truncate rounded-lg border px-3 py-2 text-xs font-medium transition ${
                  selected === entry.id
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-white/10 text-slate-400 hover:text-white"
                }`}
              >
                {entry.preview || "Saved analysis"}
              </button>
            ))}
          </div>
        </div>

        {!active && (
          <div className="mt-5 grid gap-4 sm:grid-cols-[160px_1fr]">
            <div>
              <label htmlFor="passport-risk" className="text-xs font-medium text-slate-300">
                Risk level
              </label>
              <select
                id="passport-risk"
                value={riskLevel}
                onChange={(event) => setRiskLevel(event.target.value)}
                className={`mt-2 ${inputClass}`}
              >
                <option>Low</option>
                <option>Medium</option>
                <option>High</option>
              </select>
            </div>
            <div>
              <label htmlFor="passport-summary" className="text-xs font-medium text-slate-300">
                Summary
              </label>
              <textarea
                id="passport-summary"
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                rows={3}
                className={`mt-2 ${inputClass}`}
              />
            </div>
          </div>
        )}

        {active && (
          <p className="mt-5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 text-xs leading-relaxed text-slate-400">
            Using the analysis saved on {active.date}. Risk level:{" "}
            <span className="font-semibold text-white">{active.report.riskLevel}</span>
          </p>
        )}

        {error && (
          <p role="alert" className="mt-5 text-xs text-rose-300">
            {error}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
          <p className="text-[11px] text-slate-500">
            Beta credentials are self-contained and signed. Enterprise version adds revocation.
          </p>
          <button
            type="button"
            onClick={generate}
            disabled={loading || company.trim().length < 2}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            )}
            {loading ? "Signing…" : "Generate Passport"}
          </button>
        </div>
      </section>

      {url && (
        <section className="animate-fade-up rounded-2xl border border-accent/25 bg-accent/[0.05] p-5 sm:p-7">
          <div className="flex items-center gap-2.5">
            <BadgeCheck className="h-5 w-5 text-accent" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-white">
              Your passport is ready
            </h3>
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Credential ID: <span className="font-mono text-accent">{passportId}</span>
          </p>
          <div className="mt-4 flex flex-col gap-2 sm:flex-row">
            <input readOnly value={`${typeof window !== "undefined" ? window.location.origin : ""}${url}`} className={inputClass} />
            <button type="button" onClick={copyLink} className="btn-secondary shrink-0">
              {copied ? (
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="h-4 w-4" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy link"}
            </button>
            <a href={url} className="btn-primary shrink-0">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Open
            </a>
          </div>
          <p className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Anyone with this link can verify the signature without an account.
          </p>
        </section>
      )}
    </div>
  );
}
