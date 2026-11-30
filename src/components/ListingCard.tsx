import Link from "next/link";

import { ago, categoryName, dealOf, isNew, money, period } from "@/lib/format";
import type { ListingCard as L } from "@/lib/types";

import { FavoriteButton } from "./FavoriteButton";
import { Photo } from "./Photo";
import { closedKind, DealBadge, ListingBadge } from "./ui/Badge";
import { Icon, type IconName } from "./ui/Icon";

/** Eski nom bilan moslik: `<Badge kind="top" />`. Yangi kodda `ListingBadge` (ui/Badge) ishlating. */
export { ListingBadge as Badge } from "./ui/Badge";

const num = (v: string | number | null) => (v == null ? 0 : Number(v) || 0);

/** Asosiy ko‘rsatkichlar ikonka bilan: xona · m² · sotix */
export function listingFacts(l: Pick<L, "rooms" | "area_m2" | "land_area_sotix">) {
  const out: { icon: IconName; value: string; unit: string }[] = [];
  if (l.rooms) out.push({ icon: "bed", value: String(l.rooms), unit: "xona" });
  if (num(l.area_m2)) out.push({ icon: "area", value: String(num(l.area_m2)), unit: "m²" });
  if (num(l.land_area_sotix)) out.push({ icon: "land", value: String(num(l.land_area_sotix)), unit: "sotix" });
  return out;
}

type Props = {
  l: L;
  /** so‘rov vaqti (ms): "Yangi" belgisi va "2 kun oldin" uchun */
  now: number;
  /** birinchi ekrandagi kartochkalar: rasm darhol yuklanadi */
  eager?: boolean;
  /** aralash ro‘yxatlarda (sevimlilar, o‘xshashlar) bitim turi belgisini ko‘rsatadi */
  showDeal?: boolean;
};

/**
 * E’lon kartochkasi. Butun kartochka bosiladi (sarlavha havolasi cho‘zilgan), yurak tugmasi alohida.
 * `GRID` ichida ishlatiladi: telefonda 2, planshetda 3, kompyuterda 4 ustun.
 */
export function ListingCard({ l, now, eager = false, showDeal = false }: Props) {
  const dropped = l.old_price != null && l.old_price > l.price;
  const closed = closedKind(l.status);
  const facts = listingFacts(l);
  const per = period(l);
  const fresh = !closed && isNew(l.published_at, now);

  // narx ostidagi ikkinchi qator: eski narx → so‘mdagi qiymat → "Kelishiladi"
  const approx = l.currency === "USD" && l.price_uzs > 0 ? `≈ ${money(l.price_uzs, "UZS")}` : "";

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow duration-200 hover:shadow-raised has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-brand">
      <div className="relative aspect-[4/3] overflow-hidden bg-sunken">
        <Photo
          src={l.thumb}
          alt={l.title}
          seed={l.code}
          eager={eager}
          blurhash={l.blurhash}
          className={`transition-transform duration-300 group-hover:scale-[1.04] ${closed ? "grayscale" : ""}`}
        />
        {closed ? (
          <div className="absolute inset-0 grid place-items-center bg-slate-900/45">
            <ListingBadge kind={closed} className="h-7 px-2.5 !text-[0.8125rem]" />
          </div>
        ) : (
          <div className="pointer-events-none absolute top-2 left-2 flex max-w-[calc(100%-3.25rem)] flex-wrap gap-1">
            {showDeal && <DealBadge deal={dealOf(l)} solid size="sm" />}
            {l.is_featured && <ListingBadge kind="top" size="sm" />}
            {fresh && <ListingBadge kind="new" size="sm" />}
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-end justify-between gap-1">
          {dropped && !closed ? <ListingBadge kind="drop" size="sm" className="!bg-white/95 shadow-card" /> : <span />}
          {l.images_count > 1 && (
            <span className="badge badge-sm bg-slate-900/70 text-white tabular-nums">
              <Icon name="camera" className="size-3" />
              <span className="sr-only">Rasmlar soni: </span>
              {l.images_count}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
        <p className="price flex flex-wrap items-baseline gap-x-1 text-[1.0625rem] leading-tight text-ink sm:text-xl">
          <span>{money(l.price, l.currency)}</span>
          {per && <span className="text-[0.8125rem] font-semibold tracking-normal text-ink-3 sm:text-sm">{per}</span>}
        </p>
        <p className="mt-0.5 flex h-[1.125rem] items-center gap-1.5 overflow-hidden text-xs whitespace-nowrap text-ink-3 tabular-nums">
          {dropped && (
            <s>
              <span className="sr-only">Eski narx: </span>
              {money(l.old_price!, l.currency)}
            </s>
          )}
          {approx && <span>{approx}</span>}
          {!dropped && !approx && <span>{categoryName(l.category)}</span>}
          {l.is_negotiable && !dropped && <span className="truncate">· Kelishiladi</span>}
        </p>

        {facts.length > 0 && (
          <ul className="mt-2 flex h-5 flex-wrap gap-x-2 overflow-hidden text-xs leading-5 font-medium text-ink sm:gap-x-3 sm:text-sm">
            {facts.map((f) => (
              <li key={f.icon} className="flex items-center gap-[3px] whitespace-nowrap sm:gap-1">
                <Icon name={f.icon} className="size-3 text-ink-3 sm:size-4" />
                {f.value}
                {f.icon === "bed" ? (
                  <span className="sr-only sm:not-sr-only">{f.unit}</span>
                ) : f.icon === "land" ? (
                  <>
                    <span className="sm:hidden" aria-hidden="true">
                      sot.
                    </span>
                    <span className="sr-only sm:not-sr-only">{f.unit}</span>
                  </>
                ) : (
                  <span>{f.unit}</span>
                )}
              </li>
            ))}
          </ul>
        )}

        <h3 className="mt-1.5 line-clamp-1 text-[0.8125rem] leading-snug text-ink-2 sm:text-sm">
          <Link href={`/e/${l.code}`} className="outline-none after:absolute after:inset-0 after:z-[1]">
            {l.title}
          </Link>
        </h3>

        <p className="mt-auto flex items-center gap-1 pt-2 text-xs text-ink-3">
          <Icon name="map-pin" className="size-3.5" />
          <span className="truncate">{l.mahalla ?? "G‘allaorol"}</span>
          <span className="ml-auto hidden shrink-0 pl-2 lg:inline">{ago(l.published_at, now)}</span>
        </p>
      </div>

      <FavoriteButton code={l.code} compact className="absolute top-0.5 right-0.5 z-[2] size-11" />
    </article>
  );
}

export function CardSkeleton() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-sunken" />
      <div className="space-y-2 p-3 sm:p-3.5">
        <div className="skeleton h-5 w-1/2" />
        <div className="skeleton h-3 w-1/3" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3 w-2/5" />
      </div>
    </div>
  );
}

/** E’lonlar to‘ri: telefonda 2, planshetda 3, kompyuterda 4 ustun */
export const GRID = "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4";
