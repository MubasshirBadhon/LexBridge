import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Cta() {
  return (
    <section className="border-t border-white/[0.05] pb-24 pt-20 sm:pb-28">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-accent-cyan/30 via-accent-indigo/20 to-accent/10 p-px">
          <div className="relative overflow-hidden rounded-[23px] bg-ink-900 px-6 py-14 text-center sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="grid-overlay pointer-events-none absolute inset-0 opacity-60"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-full h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
            />

            <div className="relative mx-auto max-w-2xl">
              <span className="eyebrow">Private investor preview</span>
              <h2 className="heading-2 mt-4">
                Compliance shouldn&apos;t slow down your next market
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-400">
                See how LexBridge turns two complex regulatory regimes into one
                clear path forward.
              </p>
              <div className="mt-8 flex justify-center">
                <Link href="/demo" className="btn-primary">
                  Try Live Demo
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
