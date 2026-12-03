import Image from "next/image";
import Link from "next/link";

/** Logo belgisi: UyMakon24 dumaloq logotipi (public/logo.png) */
export function LogoMark({ className = "size-9" }: { className?: string }) {
  return <Image src="/logo.png" alt="" width={72} height={72} className={`shrink-0 rounded-full ${className}`} />;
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
      <span className={`${dark ? "text-white" : "text-brand"} ${compactOnTablet ? "md:max-lg:hidden" : ""}`}>
        UyMakon<span className={dark ? "text-gold-300" : "text-gold"}>24</span>
      </span>
    </Link>
  );
}
