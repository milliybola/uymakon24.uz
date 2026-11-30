import Link from "next/link";

/** Logo belgisi (uycha + "24 soat" nuqtasi). Rangi brend tokenlaridan olinadi. */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={`shrink-0 ${className}`} aria-hidden="true">
      <rect width="36" height="36" rx="10" className="fill-brand" />
      <path d="M9 17.2a1.6 1.6 0 0 1 .6-1.25l7.4-5.9a1.6 1.6 0 0 1 2 0l7.4 5.9a1.6 1.6 0 0 1 .6 1.25V25.4A1.6 1.6 0 0 1 25.4 27H21v-5.4a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1V27h-4.4A1.6 1.6 0 0 1 9 25.4z" fill="#fff" />
      <circle cx="27" cy="9" r="3.6" className="fill-accent" stroke="#0f766e" strokeWidth="1.6" />
    </svg>
  );
}

type Props = {
  /** to‘q fon ustida (footer) */
  dark?: boolean;
  /** md–lg oralig‘ida joy tejash uchun faqat belgi ko‘rsatiladi */
  compactOnTablet?: boolean;
  className?: string;
};

export function Logo({ dark = false, compactOnTablet = false, className = "" }: Props) {
  return (
    <Link href="/" className={`flex min-h-11 shrink-0 items-center gap-2 rounded-lg text-xl font-extrabold tracking-tight ${className}`} aria-label="UyMakon24: bosh sahifa">
      <LogoMark />
      <span className={`${dark ? "text-white" : "text-ink"} ${compactOnTablet ? "md:max-lg:hidden" : ""}`}>
        UyMakon<span className={dark ? "text-brand-300" : "text-brand"}>24</span>
      </span>
    </Link>
  );
}
