import Link from "next/link";

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent-cyan via-accent to-accent-indigo text-ink-950 shadow-[0_8px_24px_-10px_rgba(56,189,248,0.8)] ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[58%] w-[58%]"
        aria-hidden="true"
      >
        <path d="M3 19h18" />
        <path d="M6 19V9" />
        <path d="M18 19V9" />
        <path d="M6 9a6 6 0 0 1 12 0" />
        <path d="M6 13h12" opacity="0.5" />
      </svg>
    </span>
  );
}

export function Brand({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`group inline-flex items-center gap-2.5 ${className}`}
      aria-label="LexBridge home"
    >
      <BrandMark className="h-9 w-9" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg font-bold tracking-tight text-white">
          Lex<span className="text-accent">Bridge</span>
        </span>
        <span className="mt-1 text-[8px] font-medium uppercase tracking-[0.14em] text-slate-500 sm:text-[9px]">
          A product by Imagiverse IT
        </span>
      </span>
    </Link>
  );
}
