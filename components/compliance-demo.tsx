"use client";

import { useEffect, useRef, useState } from "react";
import { ACCEPTED_FILES, extractFileText } from "@/lib/read-file";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  History,
  Image as ImageIcon,
  Lightbulb,
  ListChecks,
  Loader2,
  MessageCircle,
  Paperclip,
  RotateCcw,
  Send,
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
type HistoryEntry = {
  id: string;
  date: string;
  preview: string;
  riskLevel: RiskLevel;
  text: string;
  report: Report;
  mode: "fast" | "deep";
  agentCount: number;
};
type ChatMessage = { role: "user" | "assistant"; content: string };

const USAGE_KEY = "lexbridge_beta_usage";
const HISTORY_KEY = "lexbridge_beta_history";
const DAILY_LIMIT = Number(process.env.NEXT_PUBLIC_BETA_DAILY_LIMIT || "10");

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

function today() {
  return new Date().toISOString().slice(0, 10);
}

function readUsage(): { date: string; count: number } {
  try {
    const raw = localStorage.getItem(USAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { date?: string; count?: number };
      if (parsed.date === today()) return { date: today(), count: Number(parsed.count) || 0 };
    }
  } catch {
    // Ignore storage errors in private browsing modes.
  }
  return { date: today(), count: 0 };
}

function writeUsage(count: number) {
  try {
    localStorage.setItem(USAGE_KEY, JSON.stringify({ date: today(), count }));
  } catch {
    // Best-effort only.
  }
}

function readHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function writeHistory(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 10)));
  } catch {
    // Best-effort only.
  }
}

function download(name: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function downloadImage(name: string, dataUrl: string) {
  const [header, encoded] = dataUrl.split(",");
  if (!encoded) return;
  const mime = header?.match(/:(.*?);/)?.[1] ?? "image/jpeg";
  const bytes = Uint8Array.from(atob(encoded), (character) => character.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function toMarkdown(report: Report): string {
  const lines = [
    "# LexBridge Compliance Report",
    "",
    `**Overall risk:** ${report.riskLevel}`,
    "",
    "## Executive summary",
    report.summary,
    "",
    "## Key risks",
    ...report.keyRisks.map((item) => `- **${item.title}** (${item.framework}): ${item.detail}`),
    "",
    "## Compliance gaps",
    ...report.complianceGaps.map((item) => `- **${item.framework} — ${item.title}:** ${item.detail}`),
    "",
    "## Recommended actions",
    ...report.recommendedActions.map((item) => `- ${item}`),
    "",
    "## Suggested clauses",
    ...report.suggestedClauses.map((item) => `### ${item.title}\n${item.text}\n`),
    "",
    "---",
    "A product by Imagiverse IT · AI-generated, not legal advice.",
  ];
  return lines.join("\n");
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
  const [mode, setMode] = useState<"fast" | "deep">("fast");
  const [agentCount, setAgentCount] = useState(1);
  const [usage, setUsage] = useState({ date: today(), count: 0 });
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [copied, setCopied] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [visual, setVisual] = useState<{ image: string; provider: string } | null>(null);
  const [visualLoading, setVisualLoading] = useState(false);
  const [visualError, setVisualError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setUsage(readUsage());
    setHistory(readHistory());
  }, []);

  const remaining = Math.max(0, DAILY_LIMIT - usage.count);
  const gapGroups = [...frameworks, "General" as const];

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setFileError("");

    if (file.size > 5 * 1024 * 1024) {
      setFileError("That file is larger than 5 MB. Please use a smaller file.");
      return;
    }

    try {
      const content = (await extractFileText(file)).trim();
      if (content.length < 40) {
        setFileError("No readable text was found. Try a text-based PDF, DOCX, or TXT file.");
        return;
      }
      setText(content.slice(0, 20_000));
      setFileName(file.name);
      setReport(null);
      setError("");
      setMessages([]);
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
    setMessages([]);
    setVisual(null);
    setVisualError("");
  }

  async function analyze() {
    if (loading || text.trim().length < 40 || remaining <= 0) return;

    setLoading(true);
    setError("");
    setReport(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), mode }),
      });

      const data = (await response.json()) as {
        report?: Report;
        error?: string;
        agentCount?: number;
        mode?: "fast" | "deep";
      };
      if (!response.ok || !data.report) {
        throw new Error(data.error || "The analysis could not be completed.");
      }

      setReport(data.report);
      setAgentCount(data.agentCount ?? 1);
      setMessages([]);
      setQuestion("");
      setChatError("");
      setVisual(null);
      setVisualError("");

      const nextCount = readUsage().count + 1;
      writeUsage(nextCount);
      setUsage({ date: today(), count: nextCount });

      const entry: HistoryEntry = {
        id: `${Date.now()}`,
        date: new Date().toLocaleString(),
        preview: text.trim().slice(0, 90),
        riskLevel: data.report.riskLevel,
        text: text.trim(),
        report: data.report,
        mode: data.mode ?? mode,
        agentCount: data.agentCount ?? 1,
      };
      const nextHistory = [entry, ...readHistory()].slice(0, 10);
      writeHistory(nextHistory);
      setHistory(nextHistory);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function restore(entry: HistoryEntry) {
    setText(entry.text);
    setReport(entry.report);
    setAgentCount(entry.agentCount);
    setMode(entry.mode);
    setFileName("");
    setError("");
    setMessages([]);
    setVisual(null);
    setVisualError("");
  }

  async function ask() {
    if (!report || chatLoading || question.trim().length < 3) return;
    const asked = question.trim();
    setMessages((current) => [...current, { role: "user", content: asked }]);
    setQuestion("");
    setChatLoading(true);
    setChatError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: asked, report, document: text.slice(0, 6_000) }),
      });
      const data = (await response.json()) as { answer?: string; error?: string };
      if (!response.ok || !data.answer) {
        throw new Error(data.error || "The question could not be answered.");
      }
      const answer = data.answer;
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (caught) {
      setChatError(
        caught instanceof Error ? caught.message : "Please try asking again.",
      );
    } finally {
      setChatLoading(false);
    }
  }

  async function generateVisual() {
    if (!report || visualLoading) return;
    setVisualLoading(true);
    setVisualError("");
    try {
      const response = await fetch("/api/visual", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ report }),
      });
      const data = (await response.json()) as {
        image?: string;
        provider?: string;
        error?: string;
      };
      if (!response.ok || !data.image) {
        throw new Error(data.error || "The visual could not be generated.");
      }
      setVisual({ image: data.image, provider: data.provider ?? "AI provider" });
    } catch (caught) {
      setVisualError(
        caught instanceof Error ? caught.message : "Please try again.",
      );
    } finally {
      setVisualLoading(false);
    }
  }

  async function copySummary() {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report.summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
        <span className="rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 font-medium text-accent">
          Live beta · A product by Imagiverse IT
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

      {history.length > 0 && (
        <section className="surface-card p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <History className="h-4 w-4 text-accent" aria-hidden="true" />
              <h2 className="font-display text-sm font-semibold text-white">Recent analyses</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                writeHistory([]);
                setHistory([]);
              }}
              className="text-[11px] text-slate-500 transition-colors hover:text-white"
            >
              Clear history
            </button>
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {history.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => restore(entry)}
                  className="max-w-[240px] rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-[11px] text-slate-300 transition-colors hover:border-accent/30 hover:text-white"
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-medium text-white">{entry.riskLevel} risk</span>
                    <span className="text-slate-500">
                      {entry.mode === "deep" ? "Deep" : "Fast"}
                    </span>
                  </span>
                  <span className="mt-1 block truncate text-slate-500">{entry.preview}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/20 bg-accent/[0.07] px-2.5 py-1 text-[10px] font-medium text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Public beta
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
            PDF, DOCX, TXT, images · scanned files use OCR · up to 5 MB
          </span>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_FILES}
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
                  setMessages([]);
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

        <div className="mt-6 border-t border-white/[0.06] pt-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode("fast")}
              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                mode === "fast"
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
              }`}
            >
              Fast · 1 agent
            </button>
            <button
              type="button"
              onClick={() => setMode("deep")}
              className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                mode === "deep"
                  ? "border-accent/40 bg-accent/10 text-accent"
                  : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
              }`}
            >
              Deep · 4 agents
            </button>
            <span className="self-center text-[11px] text-slate-500">
              Deep runs three specialist agents plus a synthesis agent.
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-[11px] text-slate-500">
              {remaining > 0
                ? `${remaining} of ${DAILY_LIMIT} free beta analyses left today.`
                : "Daily free beta limit reached — come back tomorrow."}
            </p>
            <button
              type="button"
              onClick={analyze}
              disabled={loading || text.trim().length < 40 || remaining <= 0}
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
              {mode === "deep"
                ? "Three specialist agents are reviewing your document…"
                : "Reading your document and mapping it across three regimes…"}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            {(mode === "deep"
              ? ["GDPR agent", "EU AI Act agent", "DPDP agent", "Synthesis"]
              : [...frameworks]
            ).map((label, index) => (
              <span
                key={label}
                className="animate-pulse-soft rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-medium text-accent"
                style={{ animationDelay: `${index * 250}ms` }}
              >
                {label}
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
              <p className="mt-1 text-[11px] text-slate-500">
                {agentCount > 1
                  ? `Deep analysis · ${agentCount} agents`
                  : "Fast analysis · 1 agent"}
              </p>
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

          <section className="surface-card overflow-hidden p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent-indigo/25 bg-accent-indigo/10 text-accent-indigo">
                  <ImageIcon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    Compliance visual
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    An AI-generated risk map based on this report
                  </p>
                </div>
              </div>
              {!visual && (
                <button
                  type="button"
                  onClick={generateVisual}
                  disabled={visualLoading}
                  className="btn-secondary !px-3 !py-2 !text-xs disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {visualLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  )}
                  {visualLoading ? "Generating…" : "Generate visual"}
                </button>
              )}
            </div>

            {visualError && (
              <p role="alert" className="mt-4 text-xs text-rose-300">
                {visualError}
              </p>
            )}

            {visual && (
              <div className="mt-5 space-y-3">
                <div className="relative h-56 overflow-hidden rounded-xl border border-white/10 sm:h-64">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={visual.image}
                    alt="AI-generated compliance risk visual"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/30 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${riskStyles[report.riskLevel]}`}
                    >
                      {report.riskLevel} risk
                    </span>
                    {["GDPR", "EU AI Act", "DPDP Act"].map((framework) => (
                      <span
                        key={framework}
                        className="rounded-full border border-white/15 bg-ink-950/70 px-2.5 py-1 text-[10px] text-slate-200 backdrop-blur"
                      >
                        {framework}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span>Generated with {visual.provider} · Decorative risk map</span>
                  <button
                    type="button"
                    onClick={() => downloadImage("lexbridge-visual.jpg", visual.image)}
                    className="inline-flex items-center gap-1.5 text-accent hover:underline"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download image
                  </button>
                </div>
              </div>
            )}
          </section>

          <section className="surface-card p-5 sm:p-6">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-base font-semibold text-white">
                  Ask LexBridge
                </h3>
                <p className="text-[11px] text-slate-500">
                  Follow-up questions about this report
                </p>
              </div>
            </div>

            {messages.length > 0 && (
              <div className="mt-5 space-y-3">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        message.role === "user"
                          ? "bg-accent/15 text-slate-100"
                          : "border border-white/[0.06] bg-white/[0.03] text-slate-300"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {chatError && <p role="alert" className="mt-4 text-xs text-rose-300">{chatError}</p>}

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void ask();
                  }
                }}
                placeholder="e.g. Which finding should we fix first?"
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-ink-900/80 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={ask}
                disabled={chatLoading || question.trim().length < 3}
                className="btn-secondary disabled:cursor-not-allowed disabled:opacity-50"
              >
                {chatLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                Ask
              </button>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => download("lexbridge-report.md", toMarkdown(report), "text/markdown")}
                className="btn-secondary !px-3 !py-2 !text-xs"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download .md
              </button>
              <button
                type="button"
                onClick={() =>
                  download(
                    "lexbridge-report.json",
                    JSON.stringify(report, null, 2),
                    "application/json",
                  )
                }
                className="btn-secondary !px-3 !py-2 !text-xs"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download .json
              </button>
              <button
                type="button"
                onClick={copySummary}
                className="btn-secondary !px-3 !py-2 !text-xs"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy summary"}
              </button>
            </div>
            <button
              type="button"
              onClick={clearText}
              className="btn-secondary !px-4 !py-2.5"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Analyze another document
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-right text-[11px] text-slate-500">
            A product by Imagiverse IT · Not legal advice
          </p>
        </div>
      )}
    </div>
  );
}
