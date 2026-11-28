import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { ConsistencyChecker } from "@/components/consistency-checker";

export const metadata: Metadata = {
  title: "Cross-Document Consistency Check | LexBridge",
  description:
    "Find contradictions between a contract, privacy policy, and AI system description across GDPR, the EU AI Act, and India's DPDP Act.",
  alternates: { canonical: "/consistency" },
};

export default function ConsistencyPage() {
  return (
    <div className="min-h-screen bg-ink-950 font-sans">
      <Navbar />

      <main className="relative overflow-hidden pb-24 pt-14 sm:pt-20">
        <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-20rem] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full bg-accent-indigo/10 blur-[120px]"
        />

        <div className="container-page relative">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">Exclusive beta tool</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Your documents contradict{" "}
              <span className="text-gradient">each other</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              The contract says one thing. The privacy policy says another. The AI
              system description says a third. LexBridge finds the contradictions
              a regulator or enterprise buyer would find first.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-6xl">
            <ConsistencyChecker />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
