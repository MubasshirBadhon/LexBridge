import {
  Bot,
  ClipboardCheck,
  FileSearch,
  FileText,
  Globe2,
  ScanSearch,
  type LucideIcon,
} from "lucide-react";

type Feature = {
  icon: LucideIcon;
  title: string;
  description: string;
};

const features: Feature[] = [
  {
    icon: FileSearch,
    title: "Contract intelligence",
    description:
      "Read every clause in context. Spot liability, indemnity, and transfer gaps before they become deal blockers.",
  },
  {
    icon: Bot,
    title: "EU AI Act readiness",
    description:
      "Classify AI systems by risk and get a plain-English map of the obligations that apply to your product.",
  },
  {
    icon: Globe2,
    title: "Cross-border transfers",
    description:
      "Check EU ↔ India data flows against GDPR and DPDP requirements, with the safeguards you need to add.",
  },
  {
    icon: ScanSearch,
    title: "Explainable risk scoring",
    description:
      "Every finding comes with a score, a citation, and a reason — so your legal and engineering teams can act.",
  },
  {
    icon: ClipboardCheck,
    title: "DPDP consent & notices",
    description:
      "Validate notice language, consent flows, and processor obligations against India’s DPDP Act.",
  },
  {
    icon: FileText,
    title: "Audit-ready reports",
    description:
      "Export prioritized action plans and evidence packs your counsel, partners, and investors can actually use.",
  },
];

export function Features() {
  return (
    <section id="features" className="section-pad scroll-mt-24 border-t border-white/[0.05] bg-ink-900/40">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">What you get</span>
          <h2 className="heading-2 mt-4">
            One copilot for every cross-border compliance question
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            From the first contract review to the final audit trail, LexBridge
            turns fragmented regulations into clear next steps.
          </p>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="surface-card group p-6 transition duration-300 hover:-translate-y-1 hover:border-accent/25 hover:bg-white/[0.04]"
            >
              <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent transition-colors group-hover:bg-accent/15">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-semibold text-white">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
