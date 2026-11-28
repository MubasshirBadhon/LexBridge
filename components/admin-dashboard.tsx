"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

type KeyInfo = {
  name: string;
  configured: boolean;
  masked: string;
  source: string;
  health: { ok: boolean; error?: string; latencyMs?: number; checkedAt: string } | null;
};
type LogEntry = {
  id: string;
  at: string;
  ip: string;
  userAgent: string;
  action: string;
  status: number;
  detail: string;
};
type Message = {
  id: string;
  at: string;
  name: string;
  email: string;
  message: string;
  ip: string;
};

const TABS = ["Overview", "API Keys", "Activity", "Messages", "Security"] as const;
type Tab = (typeof TABS)[number];

const inputClass =
  "w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none";

function StatusBadge({ info }: { info: KeyInfo }) {
  if (!info.configured) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-slate-400">
        <XCircle className="h-3 w-3" aria-hidden="true" />
        Not configured
      </span>
    );
  }
  if (!info.health) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/20 bg-amber-400/10 px-2.5 py-1 text-[10px] font-medium text-amber-300">
        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
        Not tested
      </span>
    );
  }
  if (info.health.ok) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-medium text-emerald-300">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Working · {info.health.latencyMs ?? 0}ms
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/20 bg-rose-400/10 px-2.5 py-1 text-[10px] font-medium text-rose-300">
      <XCircle className="h-3 w-3" aria-hidden="true" />
      Failed · {info.health.error || "unknown"}
    </span>
  );
}

export function AdminDashboard() {
  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("mubasshir@duck.com");
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState<Tab>("Overview");
  const [keys, setKeys] = useState<KeyInfo[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [storage, setStorage] = useState("memory");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [nextPassword, setNextPassword] = useState("");

  const loadData = useCallback(async () => {
    const [keyResponse, dataResponse] = await Promise.all([
      fetch("/api/admin/keys"),
      fetch("/api/admin/data"),
    ]);
    if (keyResponse.ok) {
      const data = (await keyResponse.json()) as { keys: KeyInfo[] };
      setKeys(data.keys);
    }
    if (dataResponse.ok) {
      const data = (await dataResponse.json()) as {
        logs: LogEntry[];
        messages: Message[];
        storage: string;
      };
      setLogs(data.logs);
      setMessages(data.messages);
      setStorage(data.storage);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/session")
      .then((response) => response.json())
      .then((data: { ok: boolean }) => {
        setAuthorized(data.ok);
        if (data.ok) void loadData();
      })
      .finally(() => setChecking(false));
  }, [loadData]);

  async function login(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Login failed.");
      setPassword("");
      setAuthorized(true);
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthorized(false);
    setKeys([]);
    setLogs([]);
    setMessages([]);
  }

  async function saveKey(name: string, value: string) {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: name, value }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not save key.");
      setDrafts((current) => ({ ...current, [name]: "" }));
      setNotice(`${name} ${value ? "updated" : "override cleared"}.`);
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save key.");
    } finally {
      setBusy(false);
    }
  }

  async function runHealth() {
    setBusy(true);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/health", { method: "POST" });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Health check failed.");
      setNotice("Health check complete.");
      await loadData();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Health check failed.");
    } finally {
      setBusy(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    setError("");
    if (nextPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      setBusy(false);
      return;
    }
    try {
      const response = await fetch("/api/admin/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current: currentPassword, next: nextPassword }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not change password.");
      setCurrentPassword("");
      setNextPassword("");
      setNotice("Password changed successfully.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not change password.");
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return <div className="surface-card mx-auto max-w-md p-8 text-center text-sm text-slate-400">Checking session…</div>;
  }

  if (!authorized) {
    return (
      <div className="surface-card mx-auto max-w-md p-8">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-semibold text-white">Admin sign in</h1>
        <p className="mt-2 text-xs text-slate-500">LexBridge control panel · A product by Imagiverse IT</p>
        <form onSubmit={login} className="mt-7 space-y-4">
          <div>
            <label htmlFor="admin-email" className="text-xs font-medium text-slate-300">Email</label>
            <input id="admin-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} className={`mt-2 ${inputClass}`} />
          </div>
          <div>
            <label htmlFor="admin-password" className="text-xs font-medium text-slate-300">Password</label>
            <input id="admin-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} className={`mt-2 ${inputClass}`} />
          </div>
          {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
          <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-50">
            {busy ? <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            Sign in
          </button>
        </form>
        <a href="mailto:mubasshir@duck.com" className="glass-pill mt-6 !text-slate-300">
          <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          Access help: mubasshir@duck.com
        </a>
      </div>
    );
  }

  const working = keys.filter((key) => key.health?.ok).length;
  const configured = keys.filter((key) => key.configured).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow">LexBridge control panel</p>
          <h1 className="mt-2 font-display text-2xl font-semibold text-white">Admin dashboard</h1>
        </div>
        <button type="button" onClick={logout} className="btn-secondary !px-3 !py-2 !text-xs">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign out
        </button>
      </div>

      {notice && <p className="rounded-xl border border-emerald-400/20 bg-emerald-400/[0.07] px-4 py-3 text-xs text-emerald-300">{notice}</p>}
      {error && <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-400/[0.07] px-4 py-3 text-xs text-rose-300">{error}</p>}

      <div className="flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`rounded-xl border px-4 py-2 text-xs font-medium transition ${
              tab === item
                ? "border-accent/40 bg-accent/10 text-accent"
                : "border-white/10 bg-white/[0.03] text-slate-400 hover:text-white"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "Overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Keys configured", value: `${configured}/${keys.length}`, icon: KeyRound },
            { label: "Keys working", value: `${working}`, icon: ShieldCheck },
            { label: "Requests logged", value: `${logs.length}`, icon: Activity },
            { label: "Contact messages", value: `${messages.length}`, icon: Mail },
          ].map((stat) => (
            <section key={stat.label} className="surface-card p-5">
              <stat.icon className="h-5 w-5 text-accent" aria-hidden="true" />
              <p className="mt-4 font-display text-2xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-xs text-slate-500">{stat.label}</p>
            </section>
          ))}
          <section className="surface-card p-5 sm:col-span-2 lg:col-span-4">
            <p className="text-sm font-semibold text-white">Storage mode: {storage === "redis" ? "Upstash Redis (persistent)" : "In-memory (resets on restart)"}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              Add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in Vercel to persist keys, password changes, logs and messages across deployments.
            </p>
          </section>
        </div>
      )}

      {tab === "API Keys" && (
        <section className="space-y-4">
          <div className="flex justify-end">
            <button type="button" onClick={runHealth} disabled={busy} className="btn-primary !px-4 !py-2 !text-xs disabled:opacity-50">
              <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} aria-hidden="true" />
              Run health check
            </button>
          </div>
          {keys.map((info) => (
            <div key={info.name} className="surface-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold text-white">{info.name}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {info.masked || "No value set"} · source: {info.source}
                  </p>
                </div>
                <StatusBadge info={info} />
              </div>
              <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <input
                  type="password"
                  value={drafts[info.name] ?? ""}
                  onChange={(event) => setDrafts((current) => ({ ...current, [info.name]: event.target.value }))}
                  placeholder="Paste a new value"
                  className={`${inputClass} flex-1`}
                />
                <button type="button" onClick={() => saveKey(info.name, drafts[info.name] ?? "")} disabled={busy} className="btn-secondary !px-4 !py-2 !text-xs">
                  Save
                </button>
                {info.source === "override" && (
                  <button type="button" onClick={() => saveKey(info.name, "")} disabled={busy} className="btn-secondary !px-4 !py-2 !text-xs">
                    Clear override
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>
      )}

      {tab === "Activity" && (
        <section className="surface-card overflow-x-auto p-5">
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500">No requests logged yet.</p>
          ) : (
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="text-slate-500">
                <tr>
                  <th className="pb-3 font-medium">Time</th>
                  <th className="pb-3 font-medium">Action</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">IP</th>
                  <th className="pb-3 font-medium">Device</th>
                  <th className="pb-3 font-medium">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {logs.map((entry) => (
                  <tr key={entry.id} className="text-slate-300">
                    <td className="py-3 pr-3 whitespace-nowrap text-slate-500">{new Date(entry.at).toLocaleString()}</td>
                    <td className="py-3 pr-3 font-medium text-white">{entry.action}</td>
                    <td className="py-3 pr-3">
                      <span className={entry.status < 400 ? "text-emerald-300" : "text-rose-300"}>{entry.status}</span>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px]">{entry.ip}</td>
                    <td className="max-w-[180px] py-3 pr-3 truncate text-slate-500" title={entry.userAgent}>{entry.userAgent}</td>
                    <td className="max-w-[260px] py-3 truncate" title={entry.detail}>{entry.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {tab === "Messages" && (
        <section className="space-y-4">
          {messages.length === 0 ? (
            <div className="surface-card p-8 text-center text-sm text-slate-500">No contact messages yet.</div>
          ) : (
            messages.map((message) => (
              <article key={message.id} className="surface-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{message.name}</p>
                    <a href={`mailto:${message.email}`} className="text-xs text-accent hover:underline">{message.email}</a>
                  </div>
                  <p className="text-[11px] text-slate-500">{new Date(message.at).toLocaleString()} · {message.ip}</p>
                </div>
                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-300">{message.message}</p>
              </article>
            ))
          )}
        </section>
      )}

      {tab === "Security" && (
        <section className="surface-card max-w-xl p-6">
          <h2 className="font-display text-lg font-semibold text-white">Change admin password</h2>
          <p className="mt-1 text-xs text-slate-500">Stored as a salted hash, not plain text.</p>
          <form onSubmit={changePassword} className="mt-6 space-y-4">
            <div>
              <label htmlFor="current-password" className="text-xs font-medium text-slate-300">Current password</label>
              <input id="current-password" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} className={`mt-2 ${inputClass}`} />
            </div>
            <div>
              <label htmlFor="next-password" className="text-xs font-medium text-slate-300">New password</label>
              <input id="next-password" type="password" value={nextPassword} onChange={(event) => setNextPassword(event.target.value)} className={`mt-2 ${inputClass}`} />
            </div>
            <button type="submit" disabled={busy} className="btn-primary disabled:opacity-50">
              <Lock className="h-4 w-4" aria-hidden="true" />
              Update password
            </button>
          </form>
        </section>
      )}
    </div>
  );
}
