"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { formatPhone, site } from "@/lib/site";

import { FavoritesCount, HeartIcon } from "./FavoriteButton";
import { Logo } from "./Logo";
import { Icon, type IconName } from "./ui/Icon";

/** Asosiy navigatsiya. `deal` — bosh sahifadagi bo‘lim (?deal=), faol holatni aniqlash uchun. */
const NAV: { href: string; label: string; deal?: string }[] = [
  { href: "/", label: "Sotuv", deal: "sale" },
  { href: "/?deal=rent", label: "Ijara", deal: "rent" },
  { href: "/?deal=daily", label: "Kunlik", deal: "daily" },
  { href: "/xarita", label: "Xarita" },
  { href: "/xaridorlar", label: "Xaridorlar" },
];

const under = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function Header() {
  const path = usePathname();
  const d = useSearchParams().get("deal");
  return <HeaderView path={path} deal={d === "rent" || d === "daily" ? d : "sale"} />;
}

/** path="" — prerender paytidagi ko‘rinish (faol bo‘lim belgilanmagan) */
export function HeaderView({ path, deal = "sale" }: { path: string; deal?: string }) {
  return (
    <header className="sticky top-0 z-[1000] border-b border-line bg-white/95 backdrop-blur-md">
      <div className="container-page flex h-14 items-center gap-2 md:h-16 md:gap-4 lg:gap-6">
        <Logo compactOnTablet />

        <nav aria-label="Asosiy bo‘limlar" className="hidden md:block">
          <ul className="flex items-center gap-0.5 lg:gap-1">
            {NAV.map((n) => {
              const on = n.deal ? path === "/" && n.deal === deal : under(path, n.href);
              return (
                <li key={n.label}>
                  <Link
                    href={n.href}
                    aria-current={on ? "page" : undefined}
                    className={`flex h-10 items-center rounded-control px-2.5 text-[0.9375rem] font-semibold transition-colors lg:px-3.5 ${
                      on ? "bg-brand-50 text-brand-700" : "text-ink-2 hover:bg-sunken hover:text-ink"
                    }`}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex-1" />

        {/* telefon: asosiy bo‘limlar pastki menyuda; bu yerda unga sig‘maganlari */}
        <Link
          href="/xaridorlar"
          aria-current={under(path, "/xaridorlar") ? "page" : undefined}
          className={`-mr-1.5 flex min-h-11 items-center gap-1.5 rounded-control px-2.5 text-sm font-semibold md:hidden ${under(path, "/xaridorlar") ? "text-brand-700" : "text-ink-2"}`}
        >
          <Icon name="users" className="size-5" />
          Xaridorlar
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <HeaderIconLink href="/sevimlilar" label="Sevimlilar" on={under(path, "/sevimlilar")}>
            <span className="relative">
              <HeartIcon className="size-[1.375rem]" />
              <FavoritesCount />
            </span>
          </HeaderIconLink>
          <HeaderIconLink href="/mening-elonlarim" label="Mening e’lonlarim" on={under(path, "/mening-elonlarim")}>
            <Icon name="user" className="size-[1.375rem]" />
          </HeaderIconLink>
        </div>
        <Link href="/elon-berish" className="btn btn-primary hidden md:inline-flex">
          <Icon name="plus" className="size-[1.125rem]" strokeWidth={2.5} />
          E’lon berish
        </Link>
      </div>
    </header>
  );
}

function HeaderIconLink({ href, label, on, children }: { href: string; label: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      aria-current={on ? "page" : undefined}
      className={`grid size-11 place-items-center rounded-control transition-colors ${on ? "bg-brand-50 text-brand-700" : "text-ink-2 hover:bg-sunken hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Asosiy", icon: "home" },
  { href: "/xarita", label: "Xarita", icon: "map" },
  { href: "/elon-berish", label: "E’lon berish", icon: "plus" },
  { href: "/sevimlilar", label: "Sevimlilar", icon: "heart" },
  { href: "/mening-elonlarim", label: "Profil", icon: "user" },
];

/** Telefondagi pastki menyu. Balandligi: var(--tabbar-h) + safe-area. */
export const BottomNav = () => <BottomNavView path={usePathname()} />;

export function BottomNavView({ path }: { path: string }) {
  if (path.startsWith("/e/")) return null; // e’lon sahifasida o‘rniga qo‘ng‘iroq paneli (.action-bar) turadi
  return (
    <nav aria-label="Pastki menyu" className="fixed inset-x-0 bottom-0 z-[1000] border-t border-line bg-white pb-[var(--safe-b)] shadow-bar md:hidden">
      <ul className="mx-auto grid h-[var(--tabbar-h)] max-w-lg grid-cols-5">
        {TABS.map((t) => {
          const on = t.href === "/" ? path === "/" : under(path, t.href);
          const cta = t.icon === "plus";
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={`relative flex h-full flex-col items-center justify-end gap-1 pb-2 text-[0.6875rem] leading-none font-semibold -outline-offset-2 ${
                  on || cta ? "text-brand-700" : "text-ink-2"
                }`}
              >
                {cta ? (
                  <span className="absolute -top-3.5 grid size-12 place-items-center rounded-full bg-brand text-white shadow-[0_6px_16px_-4px_rgb(15_118_110/0.6)] ring-4 ring-white">
                    <Icon name="plus" className="size-6" strokeWidth={2.5} />
                  </span>
                ) : (
                  <span className="relative">
                    {on && <span className="absolute -top-2.5 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-full bg-brand" aria-hidden="true" />}
                    <Icon name={t.icon} className="size-6" strokeWidth={on ? 2.25 : 1.9} />
                    {t.icon === "heart" && <FavoritesCount />}
                  </span>
                )}
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

const FOOTER_GROUPS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "E’lonlar",
    links: [
      { href: "/", label: "Sotuv" },
      { href: "/?deal=rent", label: "Ijara" },
      { href: "/?deal=daily", label: "Kunlik ijara" },
      { href: "/xarita", label: "Xaritada ko‘rish" },
    ],
  },
  {
    title: "Mulk turi",
    links: [
      { href: "/?cat=hovli", label: "Hovli" },
      { href: "/?cat=kvartira", label: "Kvartira" },
      { href: "/?cat=yer", label: "Yer uchastkasi" },
      { href: "/?cat=tijorat", label: "Do‘kon va tijorat" },
    ],
  },
  {
    title: "Foydalanuvchilarga",
    links: [
      { href: "/elon-berish", label: "E’lon berish" },
      { href: "/mening-elonlarim", label: "Mening e’lonlarim" },
      { href: "/sevimlilar", label: "Sevimlilar" },
      { href: "/xaridorlar", label: "Xaridorlar izlayapti" },
      { href: "/ariza", label: "Ariza qoldirish" },
    ],
  },
];

export const Footer = () => <FooterView path={usePathname()} />;

export function FooterView({ path }: { path: string }) {
  if (path.startsWith("/xarita")) return null; // xarita butun ekranni egallaydi
  const link = "inline-flex min-h-11 items-center md:min-h-9 text-slate-300 transition-colors hover:text-white hover:underline underline-offset-4";
  return (
    <footer className="on-dark mt-14 bg-slate-900 text-sm text-slate-300 sm:mt-20">
      <div className="container-page grid gap-x-8 gap-y-9 pt-10 pb-9 sm:pt-14 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <Logo dark />
          <p className="mt-3 leading-relaxed text-slate-400">
            {site.region} tumanidagi uy, kvartira, yer va do‘kon e’lonlari. Sotuv, ijara va kunlik ijara bitta joyda.
          </p>
          {(site.phone || site.telegram) && (
            <ul className="mt-5 grid gap-1">
              {site.phone && (
                <li>
                  <a href={`tel:${site.phone.replace(/[^\d+]/g, "")}`} className={`${link} min-h-11 gap-2.5 font-semibold text-white tabular-nums`}>
                    <Icon name="phone" className="size-[1.125rem] text-brand-300" />
                    {formatPhone(site.phone)}
                  </a>
                </li>
              )}
              {site.telegram && (
                <li>
                  <a href={`https://t.me/${site.telegram}`} target="_blank" rel="noopener" className={`${link} min-h-11 gap-2.5 font-semibold text-white`}>
                    <Icon name="telegram" className="size-[1.125rem] text-brand-300" />
                    Telegram: @{site.telegram}
                  </a>
                </li>
              )}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 md:contents">
          {FOOTER_GROUPS.map((g) => (
            <nav key={g.title} aria-label={g.title}>
              <h2 className="text-xs font-bold tracking-wider text-slate-400 uppercase">{g.title}</h2>
              <ul className="mt-2.5 grid gap-0.5">
                {g.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={link}>
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-4 pb-[calc(var(--tabbar-h)+var(--safe-b)+1.5rem)] text-[0.8125rem] text-slate-400 md:pb-5">
          <span>
            © 2026 {site.name} · {site.region}, Jizzax viloyati
          </span>
          <Link href="/maxfiylik" className={`${link} min-h-11 !text-slate-400 hover:!text-white`}>
            Maxfiylik siyosati
          </Link>
        </div>
      </div>
    </footer>
  );
}
