import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { PassportGenerator } from "@/components/passport-generator";

export const metadata: Metadata = {
  title: "Compliance Passport | LexBridge",
  description:
    "Issue a signed, verifiable compliance passport for your South Asia ↔ Europe trade corridor.",
  alternates: { canonical: "/passport" },
};

export default function PassportPage() {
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
            <span className="eyebrow">Verifiable trust credential</span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              Trust, <span className="text-gradient">packaged</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              Stop answering the same due-diligence questionnaire. Issue a signed
              Compliance Passport that EU buyers and investors can verify in one click.
            </p>
          </div>

          <div className="mx-auto mt-12 max-w-4xl">
            <PassportGenerator />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
