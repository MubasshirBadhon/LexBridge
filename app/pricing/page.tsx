import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Sparkles } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Pricing | LexBridge",
  description:
    "LexBridge freemium pricing: start free with GDPR, EU AI Act, and DPDP Act analysis, then scale with Pro and Enterprise plans.",
  alternates: {
    canonical: "/pricing",
  },
};

const plans = [
  {
    name: "Free",
    price: "€0",
    period: "forever",
    description: "For founders and teams exploring cross-border compliance.",
    features: [
      "5 document analyses per month",
      "GDPR, EU AI Act & DPDP Act checks",
      "Risk level and gap summary",
      "Recommended actions",
      "Community support",
    ],
    cta: "Start free analysis",
    href: "/demo",
    featured: false,
  },
  {
    name: "Pro",
    price: "€49",
    period: "per month",
    description: "For teams shipping to Europe or onboarding Indian partners.",
    features: [
      "Unlimited document analyses",
      "Suggested, ready-to-adapt clauses",
      "Audit-ready report exports",
      "Prioritized remediation plans",
      "Priority email support",
    ],
    cta: "Try Pro preview",
    href: "/demo",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "tailored",
    description: "For regulated enterprises, GCCs, and legal teams at scale.",
    features: [
      "Dedicated workspace and SSO",
      "Custom compliance playbooks",
      "Bulk document and vendor review",
      "Security review and DPA",
      "Named onboarding specialist",
    ],
    cta: "Contact sales",
    href: "mailto:hello@imagiverseit.com",
    featured: false,
  },
];

const faqs = [
  {
    question: "Is there really a free plan?",
    answer:
      "Yes. The Free plan is designed for teams that want to see real analysis before committing. No credit card is required to try the live preview.",
  },
  {
    question: "Which regulations does LexBridge cover?",
    answer:
      "Every analysis checks GDPR, the EU AI Act, and India’s DPDP Act in one pass, so you can see cross-border exposure in a single report.",
  },
  {
    question: "Can I change plans later?",
    answer:
      "Absolutely. Start free, upgrade when you need unlimited analyses, and move to Enterprise when you need custom playbooks and security review.",
  },
];

export default function PricingPage() {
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
            <span className="eyebrow">Simple, freemium pricing</span>
            <h1 className="heading-2 mt-5">
              Start free. Scale when compliance becomes a growth engine.
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
              One workspace for GDPR, the EU AI Act, and India’s DPDP Act.
              Transparent plans for startups, scale-ups, and enterprises.
            </p>
            <p className="mt-4 text-xs text-slate-500">
              Free during beta · Paid plans shown for the upcoming release · Prices in EUR
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-6xl gap-5 lg:grid-cols-3">
            {plans.map((plan) => (
              <section
                key={plan.name}
                className={`surface-card relative flex flex-col p-7 ${
                  plan.featured ? "!border-accent/30 !shadow-glow" : ""
                }`}
              >
                {plan.featured && (
                  <span className="absolute -top-3 left-7 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent-cyan to-accent px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-950">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Most popular
                  </span>
                )}

                <h2 className="font-display text-xl font-semibold text-white">{plan.name}</h2>
                <p className="mt-2 min-h-[40px] text-sm leading-relaxed text-slate-400">
                  {plan.description}
                </p>

                <div className="mt-7 flex items-end gap-2">
                  <span className="font-display text-4xl font-bold text-white">{plan.price}</span>
                  <span className="pb-1 text-xs text-slate-500">{plan.period}</span>
                </div>

                <ul className="mt-7 flex-1 space-y-3 border-t border-white/[0.06] pt-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href={plan.href}
                  className={`mt-8 w-full ${plan.featured ? "btn-primary" : "btn-secondary"}`}
                >
                  {plan.cta}
                  {plan.href.startsWith("/") && (
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  )}
                </Link>
              </section>
            ))}
          </div>

          <div className="mx-auto mt-20 max-w-3xl">
            <h2 className="text-center font-display text-2xl font-semibold text-white">
              Frequently asked questions
            </h2>
            <div className="mt-8 space-y-3">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="surface-card group p-5 [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-white">
                    {faq.question}
                    <span className="text-accent transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-slate-400">{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
