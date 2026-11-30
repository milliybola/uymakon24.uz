import Link from "next/link";

import { ago, categoryName, money, period } from "@/lib/format";
import { toHref } from "@/lib/query";
import type { Buyer, ListingCard, ListingQuery } from "@/lib/types";

import { Carousel } from "./Carousel";
import { listingFacts } from "./ListingCard";
import { Photo } from "./Photo";
import { Badge, ButtonLink, CATEGORY_ICON, Icon, ListingBadge, type IconName } from "./ui";

/* ---------- Tez havolalar ---------- */

const QUICK: { href: string; icon: IconName; title: string; short: string; text: string }[] = [
  { href: "/xarita", icon: "map", title: "Xaritada ko‘rish", short: "Xaritada", text: "Narxlar xaritada, yaqiningizdagilar" },
  { href: "/xaridorlar", icon: "users", title: "Xaridorlar", short: "Xaridorlar", text: "Kim nima izlayapti" },
  { href: "/ariza", icon: "document", title: "Ariza qoldirish", short: "Ariza", text: "Mos e’lon chiqsa, xabar beramiz" },
];

/** Telefonda uchta ixcham tugma (ikonka ustida), kompyuterda izohli qatorlar. */
export function QuickLinks() {
  return (
    <nav aria-label="Tez havolalar" className="mt-4 sm:mt-6">
      <ul className="grid grid-cols-3 gap-2 sm:gap-4">
        {QUICK.map((q) => (
          <li key={q.href}>
            <Link
              href={q.href}
              className="card card-hover flex h-full min-h-11 flex-col items-center gap-1.5 px-2 py-3 text-center hover:border-line-strong md:flex-row md:gap-3 md:p-4 md:text-left"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-brand-50 text-brand md:size-11">
                <Icon name={q.icon} className="size-5 md:size-[1.375rem]" />
              </span>
              <span className="min-w-0 md:flex-1">
                <span className="block text-[0.8125rem] leading-tight font-bold md:text-[0.9375rem]">
                  <span className="md:hidden">{q.short}</span>
                  <span className="hidden md:inline">{q.title}</span>
                </span>
                <span className="t-caption mt-0.5 hidden truncate lg:block">{q.text}</span>
              </span>
              <Icon name="chevron-right" className="hidden size-5 text-ink-3 md:block" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---------- VIP lenta ---------- */

export function VipCarousel({ items }: { items: ListingCard[] }) {
  if (!items.length) return null;
  return (
    <section className="section" aria-labelledby="vip-title">
      <Carousel
        label="VIP e’lonlar"
        header={
          <h2 id="vip-title" className="t-h2 flex min-w-0 items-center gap-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-vip text-vip-ink">
              <Icon name="crown" className="size-[1.125rem]" />
            </span>
            VIP e’lonlar
          </h2>
        }
      >
        {items.map((l, i) => {
          const facts = listingFacts(l);
          const per = period(l);
          return (
            <li key={l.code} className="w-[80%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]">
              <Link
                href={`/e/${l.code}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-card bg-sunken text-white sm:aspect-[16/11]"
              >
                <Photo
                  src={l.thumb}
                  alt=""
                  seed={l.code}
                  eager={i < 2}
                  blurhash={l.blurhash}
                  className="transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <span className="absolute inset-0 bg-gradient-to-b from-transparent from-35% to-slate-950/85" aria-hidden="true" />
                <span className="absolute top-3 left-3">
                  <ListingBadge kind="vip" />
                </span>
                <span className="absolute inset-x-4 bottom-3.5 block">
                  <span className="price flex items-baseline gap-1 text-[1.375rem] leading-tight sm:text-2xl">
                    {money(l.price, l.currency)}
                    {per && <span className="text-sm font-semibold tracking-normal text-white/85">{per}</span>}
                  </span>
                  <span className="mt-0.5 line-clamp-1 block text-[0.9375rem] font-semibold">{l.title}</span>
                  <span className="mt-1 flex items-center gap-x-3 overflow-hidden text-[0.8125rem] whitespace-nowrap text-white/90">
                    {facts.map((f) => (
                      <span key={f.icon} className="flex items-center gap-1">
                        <Icon name={f.icon} className="size-3.5" />
                        {f.value} {f.unit}
                      </span>
                    ))}
                    <span className="flex min-w-0 items-center gap-1">
                      <Icon name="map-pin" className="size-3.5" />
                      <span className="truncate">{l.mahalla ?? "G‘allaorol"}</span>
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </Carousel>
    </section>
  );
}

/* ---------- Qo‘llangan filtrlar ---------- */

/** Natijalar ustidagi chiplar: har biri o‘z filtrini olib tashlaydi (oddiy havola, JS kerak emas). */
export function ActiveFilters({ query }: { query: ListingQuery }) {
  const items: { label: string; href: string }[] = [];
  if (query.q) items.push({ label: `“${query.q}”`, href: toHref({ ...query, q: undefined }) });
  if (query.category) items.push({ label: categoryName(query.category), href: toHref({ ...query, category: undefined }) });
  if (query.rooms) items.push({ label: `${query.rooms.split(",").join(", ")} xona`, href: toHref({ ...query, rooms: undefined }) });
  if (query.price_min || query.price_max) {
    const [a, b] = [query.price_min, query.price_max];
    const label = a && b ? `${money(a, "UZS")} – ${money(b, "UZS")}` : a ? `${money(a, "UZS")} dan` : `${money(b!, "UZS")} gacha`;
    items.push({ label, href: toHref({ ...query, price_min: undefined, price_max: undefined }) });
  }
  if (!items.length) return null;

  return (
    <div className="scroll-x -mx-4 mb-4 items-center gap-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
      <ul aria-label="Qo‘llangan filtrlar" className="contents">
        {items.map((f) => (
          <li key={f.href} className="shrink-0 sm:max-w-full">
            <Link
              href={f.href}
              scroll={false}
              className="chip max-w-full border-brand/40 bg-brand-50 pr-3 text-brand-900 hover:border-brand md:min-h-9"
              aria-label={`${f.label}: filtrni olib tashlash`}
            >
              <span className="truncate">{f.label}</span>
              <Icon name="x" className="size-4 text-brand-700" />
            </Link>
          </li>
        ))}
      </ul>
      <Link href={toHref({ deal: query.deal, sort: query.sort })} scroll={false} className="btn btn-ghost btn-sm">
        Hammasini tozalash
      </Link>
    </div>
  );
}

/* ---------- Xaridor so‘rovi ---------- */

const INTENT = {
  buy: { label: "Sotib oladi", tone: "sale" },
  rent: { label: "Ijaraga oladi", tone: "rent" },
} as const;

export function BuyerCard({ b, now }: { b: Buyer; now: number }) {
  return (
    <article className="card card-pad flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <Badge tone={INTENT[b.intent].tone}>{INTENT[b.intent].label}</Badge>
        <span className="t-caption flex items-center gap-1">
          <Icon name="clock" className="size-3.5" />
          {ago(b.created_at, now)}
        </span>
      </div>
      <h3 className="price mt-3 text-lg leading-tight sm:text-xl">
        <span className="sr-only">Byudjet: </span>
        {b.budget}
      </h3>
      {b.category && (
        <p className="mt-2 flex items-center gap-1.5 text-sm font-semibold text-ink">
          <Icon name={CATEGORY_ICON[b.category]} className="size-4 text-ink-3" />
          {categoryName(b.category)}
        </p>
      )}
      {b.note && <p className="t-small mt-1">{b.note}</p>}
    </article>
  );
}

export function BuyerCardSkeleton() {
  return (
    <div className="card card-pad" aria-hidden="true">
      <div className="flex justify-between">
        <div className="skeleton h-6 w-24" />
        <div className="skeleton h-4 w-16" />
      </div>
      <div className="skeleton mt-3 h-6 w-2/3" />
      <div className="skeleton mt-3 h-4 w-1/3" />
      <div className="skeleton mt-2 h-4 w-4/5" />
    </div>
  );
}

/* ---------- E’lon berishga chaqiriq ---------- */

const SELL_POINTS = ["E’lon berish bepul", "Telegram orqali bir daqiqada kirasiz", "Moderator tekshiradi va saytda chiqadi"];

export function SellCta() {
  return (
    <section className="on-dark section rounded-card bg-brand-900 p-5 text-white sm:rounded-panel sm:p-8 lg:flex lg:items-center lg:gap-10" aria-labelledby="sell-title">
      <div className="flex-1">
        <h2 id="sell-title" className="t-h2">
          Mulkingizni sotmoqchimisiz yoki ijaraga bermoqchimisiz?
        </h2>
        <ul className="mt-4 grid gap-2 text-[0.9375rem] text-brand-100 sm:grid-cols-3 sm:gap-4 lg:max-w-2xl">
          {SELL_POINTS.map((p) => (
            <li key={p} className="flex items-start gap-2 leading-snug">
              <Icon name="check-circle" className="mt-px size-[1.125rem] text-brand-300" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <ButtonLink href="/elon-berish" variant="inverse" size="lg" icon="plus" className="mt-5 w-full sm:w-auto lg:mt-0">
        E’lon berish
      </ButtonLink>
    </section>
  );
}
