import Link from "next/link";
import { Brand } from "./brand";

const columns = [
  {
    title: "Platform",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#audience", label: "Who it's for" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/demo", label: "Live demo" },
    ],
  },
  {
    title: "Frameworks",
    links: [
      { href: "/#features", label: "GDPR" },
      { href: "/#features", label: "EU AI Act" },
      { href: "/#features", label: "India’s DPDP Act" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/[0.06] bg-ink-950">
      <div className="container-page py-14">
        <div className="flex flex-col justify-between gap-10 md:flex-row">
          <div className="max-w-sm">
            <Brand />
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              AI Compliance Copilot for South Asia ↔ Europe.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Contracts, AI systems, and data transfers — analyzed in seconds.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:gap-16">
            {columns.map((column) => (
              <div key={column.title}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                  {column.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-slate-400 transition-colors hover:text-accent"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} LexBridge. All rights reserved.</span>
          <span>Built for South Asia ↔ Europe</span>
        </div>
      </div>
    </footer>
  );
}
