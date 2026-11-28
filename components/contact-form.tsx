"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-ink-900/80 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-600 focus:border-accent/40 focus:outline-none";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSent(false);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Could not send message.");
      setSent(true);
      setName("");
      setEmail("");
      setMessage("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not send message.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="text-xs font-medium text-slate-300">Name</label>
          <input id="contact-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className={`mt-2 ${inputClass}`} />
        </div>
        <div>
          <label htmlFor="contact-email" className="text-xs font-medium text-slate-300">Email</label>
          <input id="contact-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" className={`mt-2 ${inputClass}`} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-message" className="text-xs font-medium text-slate-300">Message</label>
        <textarea id="contact-message" value={message} onChange={(event) => setMessage(event.target.value)} rows={5} placeholder="Tell us what you're building or what you need…" className={`mt-2 ${inputClass}`} />
      </div>
      {error && <p role="alert" className="text-xs text-rose-300">{error}</p>}
      {sent && (
        <p className="flex items-center gap-2 text-xs text-emerald-300">
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          Thanks — your message has been sent.
        </p>
      )}
      <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        Send message
      </button>
    </form>
  );
}
