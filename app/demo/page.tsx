import type { Metadata } from "next";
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
          </div>

          <div className="mx-auto mt-12 max-w-5xl">
            <ComplianceDemo />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
