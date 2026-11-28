import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, Link2, Mail } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { ComplianceDemo } from "@/components/compliance-demo";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Live Demo | LexBridge",
  description:
    "Analyze contracts, privacy policies, and AI system descriptions against GDPR, the EU AI Act, and India’s DPDP Act with LexBridge by Imagiverse IT.",
  alternates: {
    canonical: "/demo",
  },
};

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-ink-950 font-sans">
      <Navbar />

      <main className="relative overflow-hidden pb-24 pt-14 sm:pt-20">
        <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-20rem] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]"
        />

        <div className="container-page relative">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">Public beta · Live tool</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Compliance analysis, <span className="text-gradient">in seconds</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              Paste text or attach a PDF, DOCX, or TXT file. LexBridge maps it
              against GDPR, the EU AI Act, and India’s DPDP Act — then gives you
              a clear, structured report. Free during beta.
            </p>
            <Link href="/about#contact" className="glass-pill animate-float-slow mt-6 !text-slate-200">
              <Mail className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              Questions? Talk to the developer
            </Link>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-3 sm:grid-cols-2">
            <Link
              href="/consistency"
              className="surface-card group flex items-center justify-between gap-4 p-5 transition-colors hover:border-accent-indigo/30"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-indigo">
                  Exclusive beta tool
                </p>
                <h2 className="mt-2 font-display text-base font-semibold text-white">
                  Cross-document consistency check
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Find contradictions before a regulator does.
                </p>
              </div>
              <Link2 className="h-5 w-5 shrink-0 text-accent-indigo transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            <Link
              href="/passport"
              className="surface-card group flex items-center justify-between gap-4 p-5 transition-colors hover:border-accent/30"
            >
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">
                  Verifiable credential
                </p>
                <h2 className="mt-2 font-display text-base font-semibold text-white">
                  Compliance Passport
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Turn your analysis into a shareable trust signal.
                </p>
              </div>
              <BadgeCheck className="h-5 w-5 shrink-0 text-accent transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>

          <div className="mx-auto mt-8 max-w-5xl">
            <ComplianceDemo />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
