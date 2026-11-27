import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { ComplianceDemo } from "@/components/compliance-demo";

export const metadata: Metadata = {
  title: "Live Demo | LexBridge",
  description:
    "Analyze contracts, privacy policies, and AI system descriptions against GDPR, the EU AI Act, and India’s DPDP Act with LexBridge.",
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
            <span className="eyebrow">Live investor preview</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Compliance analysis,{" "}
              <span className="text-gradient">in seconds</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              Paste a contract, privacy policy, or AI system description.
              LexBridge maps it against GDPR, the EU AI Act, and India’s DPDP
              Act — then gives you a clear, structured report.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-5xl">
            <ComplianceDemo />
          </div>
        </div>
      </main>

      <footer className="border-t border-white/[0.06]">
        <div className="container-page flex flex-col gap-4 py-8 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-medium text-slate-300 transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to LexBridge
          </Link>
          <span>© {new Date().getFullYear()} LexBridge · A product by Imagiverse IT</span>
        </div>
      </footer>
    </div>
  );
}
