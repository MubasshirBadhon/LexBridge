import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { Brand } from "./brand";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/#features", label: "Features" },
      { href: "/#audience", label: "Who it's for" },
      { href: "/#how-it-works", label: "How it works" },
      { href: "/demo", label: "Live demo" },
      { href: "/consistency", label: "Consistency check" },
      { href: "/passport", label: "Compliance Passport" },
      { href: "/pricing", label: "Pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About LexBridge" },
      { href: "/about#contact", label: "Imagiverse IT" },
      { href: "/demo", label: "Beta access" },
      { href: "/about#contact", label: "Contact" },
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
    <footer className="border-t border-white/10 bg-ink-950/70 backdrop-blur-2xl">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2.7fr]">
          <div className="max-w-sm">
            <Brand />
            <p className="mt-5 text-sm leading-relaxed text-slate-400">
              AI Compliance Copilot for South Asia ↔ Europe. Contracts, AI
              systems, and data transfers — analyzed in seconds.
            </p>
            <p className="mt-4 text-xs font-medium text-accent">
              lexbridge.imagiverseit.com
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-6">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-300">
                  {column.title}
                </h2>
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

        <div className="glass-panel mt-12 flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
              Talk to the developer
            </p>
            <p className="mt-2 font-display text-lg font-semibold text-white">
              Mustofa Mubasshir Badhon
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Builder of LexBridge · Imagiverse IT
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="mailto:mubasshir@duck.com" className="btn-secondary !px-4 !py-2.5 !text-xs">
              <Mail className="h-4 w-4" aria-hidden="true" />
              mubasshir@duck.com
            </a>
            <a href="tel:+8801815759982" className="btn-secondary !px-4 !py-2.5 !text-xs">
              <Phone className="h-4 w-4" aria-hidden="true" />
              +880 1815 759982
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-white/[0.06] pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            © {new Date().getFullYear()} LexBridge · A product by Imagiverse IT.
            All rights reserved.
          </span>
          <span>Built for South Asia ↔ Europe</span>
        </div>
      </div>
    </footer>
  );
}
