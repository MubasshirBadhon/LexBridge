import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Globe2, Mail, Phone, ScanSearch, ShieldCheck, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "About | LexBridge",
  description:
    "LexBridge is an AI compliance copilot by Imagiverse IT, helping South Asian and European companies work together with confidence.",
  alternates: {
    canonical: "/about",
  },
};

const pillars = [
  {
    icon: Globe2,
    title: "Two markets, one view",
    description:
      "South Asia and Europe are deeply connected by software, services, and talent. The rules should be understandable in one place.",
  },
  {
    icon: ScanSearch,
    title: "Explainable by design",
    description:
      "Every finding shows what was reviewed, which regime it relates to, and what to do next. No opaque scores or black-box answers.",
  },
  {
    icon: ShieldCheck,
    title: "Built for real teams",
    description:
      "Founders, lawyers, engineers, and investors need the same clear picture. LexBridge turns dense documents into shared decisions.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-ink-950 font-sans">
      <Navbar />

      <main className="relative overflow-hidden pb-24 pt-14 sm:pt-20">
        <div aria-hidden="true" className="grid-overlay pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-22rem] h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-accent/10 blur-[130px]"
        />

        <div className="container-page relative">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow">About LexBridge</span>
            <h1 className="heading-2 mt-5">
              Compliance should connect markets, not divide them
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              LexBridge is an AI compliance copilot by{" "}
              <span className="font-medium text-white">Imagiverse IT</span>, built
              for the companies and teams working across South Asia and Europe.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl gap-5 md:grid-cols-3">
            {pillars.map(({ icon: Icon, title, description }) => (
              <article key={title} className="surface-card p-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-5 font-display text-lg font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
              </article>
            ))}
          </div>

          <div className="mx-auto mt-16 grid max-w-5xl gap-8 rounded-3xl border border-white/[0.06] bg-white/[0.02] p-8 sm:p-12 lg:grid-cols-2">
            <div>
              <span className="eyebrow">The problem</span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-white">
                Two regulatory worlds, one fast-moving business
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                A European enterprise and an Indian delivery team can sign a
                contract in a day — then spend weeks untangling GDPR transfer
                terms, AI Act obligations, and DPDP consent requirements. That
                friction slows deals, onboarding, and market entry.
              </p>
            </div>
            <div>
              <span className="eyebrow">Our answer</span>
              <h2 className="mt-4 font-display text-2xl font-semibold text-white">
                Analysis you can act on in minutes
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-slate-400">
                Paste a document into LexBridge and get a structured report:
                risk level, concrete risks, framework-by-framework gaps,
                prioritized actions, and suggested clauses. Built by Imagiverse
                IT to make cross-border compliance a growth advantage.
              </p>
            </div>
          </div>

          <section id="contact" className="mx-auto mt-16 max-w-4xl scroll-mt-24 rounded-3xl border border-white/[0.06] bg-white/[0.02] p-7 sm:p-10">
            <span className="eyebrow">Talk to us</span>
            <h2 className="mt-4 font-display text-2xl font-semibold text-white">
              Building something across South Asia and Europe?
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400">
              Tell us what you&apos;re working on. Messages go straight to the LexBridge team at Imagiverse IT.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>

            <div className="glass-panel mt-8 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
                  Direct contact
                </p>
                <p className="mt-2 text-sm font-semibold text-white">
                  Mustofa Mubasshir Badhon
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Developer · LexBridge by Imagiverse IT
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <a href="mailto:mubasshir@duck.com" className="btn-secondary !px-3 !py-2 !text-xs">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  Email
                </a>
                <a href="tel:+8801815759982" className="btn-secondary !px-3 !py-2 !text-xs">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  Call / WhatsApp
                </a>
              </div>
            </div>
          </section>

          <div className="mx-auto mt-16 max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-accent/20 bg-accent/[0.07] px-3 py-1.5 text-xs font-medium text-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              A product by Imagiverse IT
            </span>
            <h2 className="mt-6 font-display text-2xl font-semibold text-white">
              See what LexBridge can do
            </h2>
            <p className="mt-3 text-sm text-slate-400">
              Try the public beta at lexbridge.imagiverseit.com.
            </p>
            <div className="mt-7 flex justify-center">
              <Link href="/demo" className="btn-primary">
                Try Live Demo
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
