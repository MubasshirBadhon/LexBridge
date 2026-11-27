import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Clock3, Sparkles } from "lucide-react";
import { Brand } from "@/components/brand";

export const metadata: Metadata = {
  title: "Live Demo – Coming Soon | LexBridge",
  description:
    "Live Demo – Coming Soon (Investor Preview). LexBridge is in private preview with early access for investors and design partners.",
  alternates: {
    canonical: "/demo",
  },
};

export default function DemoPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-ink-950 font-sans">
      <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[-22rem] h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[130px]"
      />

      <header className="container-page relative z-10 flex h-20 items-center justify-between">
        <Brand />
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to site
        </Link>
      </header>

      <main className="container-page relative z-10 flex flex-1 items-center justify-center py-14">
        <div className="w-full max-w-xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Investor Preview
          </span>

          <div className="surface-card mt-7 px-6 py-12 sm:px-12 sm:py-14">
            <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/20 bg-accent/10 text-accent">
              <Clock3 className="h-6 w-6" aria-hidden="true" />
            </div>

            <h1 className="mt-7 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              Live Demo – Coming Soon (Investor Preview)
            </h1>

            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-slate-400 sm:text-base">
              We&apos;re putting the finishing touches on the live compliance
              workspace. Early access opens to investors and design partners
              first.
            </p>

            <div className="mt-9">
              <Link href="/" className="btn-secondary">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to home
              </Link>
            </div>
          </div>

          <p className="mt-7 text-xs text-slate-500">
            LexBridge · AI Compliance for South Asia ↔ Europe
          </p>
        </div>
      </main>
    </div>
  );
}
