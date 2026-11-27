const steps = [
  {
    number: "01",
    title: "Upload or connect",
    description:
      "Drop in a contract, DPA, policy, or connect your data sources. No configuration or legal jargon required.",
  },
  {
    number: "02",
    title: "AI maps the gap",
    description:
      "LexBridge cross-references GDPR, the EU AI Act, and the DPDP Act, then flags risks in plain English with citations.",
  },
  {
    number: "03",
    title: "Act with confidence",
    description:
      "Get a prioritized action plan and an audit-ready report you can share with legal, product, and investors.",
  },
];

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="section-pad scroll-mt-24 border-t border-white/[0.05] bg-ink-900/40"
    >
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How it works</span>
          <h2 className="heading-2 mt-4">
            From document to decision in three steps
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-400">
            A workflow your whole team can follow — no specialist training, no
            weeks of manual review.
          </p>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3 md:gap-6">
          <div
            aria-hidden="true"
            className="absolute left-16 right-16 top-7 hidden h-px bg-gradient-to-r from-accent/10 via-accent/40 to-accent/10 md:block"
          />

          {steps.map((step) => (
            <div key={step.number} className="relative text-center md:text-left">
              <div className="relative z-10 mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-accent/25 bg-ink-850 font-display text-sm font-bold text-accent shadow-[0_0_35px_-12px_rgba(56,189,248,0.8)] md:mx-0">
                {step.number}
              </div>
              <h3 className="mt-6 font-display text-xl font-semibold text-white">
                {step.title}
              </h3>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-slate-400 md:mx-0">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
