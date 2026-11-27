import Link from "next/link";
import { ArrowRight, Building2, Check, Landmark } from "lucide-react";

type Audience = {
  eyebrow: string;
  title: string;
  description: string;
  points: string[];
  icon: typeof Building2;
  accent: "cyan" | "indigo";
};

const audiences: Audience[] = [
  {
    eyebrow: "For South Asian companies",
    title: "Grow into Europe without legal guesswork",
    description:
      "SaaS products, IT services firms, and global capability centres can ship to European customers with compliance built in from day one.",
    points: [
      "Review customer contracts and DPAs in minutes",
      "Understand GDPR and EU AI Act obligations early",
      "Show enterprise buyers a credible compliance posture",
    ],
    icon: Building2,
    accent: "cyan",
  },
  {
    eyebrow: "For European companies",
    title: "Work with Indian partners with confidence",
    description:
      "Enterprises and vendors can assess Indian suppliers, data flows, and AI systems against the rules that matter on both sides.",
    points: [
      "Assess vendors and processors before onboarding",
      "Map EU ↔ India transfers and required safeguards",
      "Track DPDP readiness across your delivery teams",
    ],
    icon: Landmark,
    accent: "indigo",
  },
];

export function Audience() {
  return (
    <section
      id="audience"
      className="section-pad scroll-mt-24 border-t border-white/[0.05]"
    >
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Who it&apos;s for</span>
          <h2 className="heading-2 mt-4">
            Built for both sides of the bridge
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            Compliance is a shared problem. LexBridge gives each team the same
            clear view of the risks and the work ahead.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {audiences.map(({ eyebrow, title, description, points, icon: Icon, accent }) => (
            <article
              key={eyebrow}
              className="surface-card relative overflow-hidden p-7 sm:p-8"
            >
              <div
                aria-hidden="true"
                className={`absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl ${
                  accent === "cyan" ? "bg-accent/10" : "bg-accent-indigo/10"
                }`}
              />
              <div className="relative">
                <div
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                    accent === "cyan"
                      ? "border-accent/20 bg-accent/10 text-accent"
                      : "border-accent-indigo/20 bg-accent-indigo/10 text-accent-indigo"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                  {eyebrow}
                </p>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  {title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {description}
                </p>

                <ul className="mt-6 space-y-3">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-3 text-sm text-slate-300"
                    >
                      <span
                        className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                          accent === "cyan"
                            ? "bg-accent/15 text-accent"
                            : "bg-accent-indigo/15 text-accent-indigo"
                        }`}
                      >
                        <Check className="h-3 w-3" aria-hidden="true" />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/demo"
                  className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-accent transition-colors hover:text-white"
                >
                  See it in action
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
