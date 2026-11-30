"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";

import { listingFacts } from "@/components/ListingCard";
import { Photo } from "@/components/Photo";
import { DealBadge, Icon, ListingBadge } from "@/components/ui";
import { categoryName, DEALS, dealName, dealOf, money, period, pinPrice, priceText } from "@/lib/format";
import type { Deal, ListingCard } from "@/lib/types";

import { LeafletMap, type Pin } from ".";

/** Sarlavha va pastki menyu orasidagi butun balandlik (xarita sahifasida footer yo‘q) */
const MAP_HEIGHT = "h-[calc(100dvh-var(--header-h)-var(--tabbar-h)-var(--safe-b))]";

function Price({ l, className = "" }: { l: ListingCard; className?: string }) {
  const per = period(l);
  return (
    <span className={`price text-ink ${className}`}>
      {money(l.price, l.currency)}
      {per && <span className="text-[0.8125rem] font-semibold tracking-normal text-ink-3">{per}</span>}
    </span>
  );
}

function Facts({ l, className = "" }: { l: ListingCard; className?: string }) {
  const facts = listingFacts(l);
  if (!facts.length) return null;
  return (
    <span className={`flex flex-wrap gap-x-2.5 text-[0.8125rem] font-medium text-ink ${className}`}>
      {facts.map((f) => (
        <span key={f.icon} className="flex items-center gap-1 whitespace-nowrap">
          <Icon name={f.icon} className="size-3.5 text-ink-3" />
          {f.value} {f.unit}
        </span>
      ))}
    </span>
  );
}

export function MapView({ items, deal }: { items: ListingCard[]; deal: Deal }) {
  const [active, setActive] = useState<number | null>(null);
  const [flyTo, setFlyTo] = useState<[number, number] | null>(null);
  const [me, setMe] = useState<[number, number] | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");
  const list = useRef<HTMLUListElement>(null);

  const pins = useMemo<Pin[]>(
    () =>
      items.map((l) => ({
        id: l.code,
        lat: Number(l.lat),
        lng: Number(l.lng),
        label: pinPrice(l),
        top: l.is_featured,
        title: `${priceText(l)} · ${l.title}`,
      })),
    [items],
  );
  const sel = items.find((l) => l.code === active) ?? null;

  const select = (code: number, move = false) => {
    setActive(code);
    const l = items.find((x) => x.code === code);
    if (move && l) setFlyTo([Number(l.lat), Number(l.lng)]);
    // xaritadagi narx bosilganda ro‘yxatdagi mos qator ko‘rinadigan joyga suriladi
    if (!move) list.current?.querySelector(`[data-code="${code}"]`)?.scrollIntoView({ block: "nearest" });
  };

  const locate = () => {
    setGeoError("");
    if (!navigator.geolocation) return setGeoError("Brauzeringiz joylashuvni aniqlay olmaydi.");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const at: [number, number] = [p.coords.latitude, p.coords.longitude];
        setLocating(false);
        setMe(at);
        setFlyTo(at);
      },
      () => {
        setLocating(false);
        setGeoError("Joylashuvga ruxsat berilmadi.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div className={`grid md:grid-cols-[380px_minmax(0,1fr)] ${MAP_HEIGHT}`}>
      <h1 className="sr-only">Xaritada e’lonlar: {dealName(deal)}</h1>

      {/* kompyuter: chapda ro‘yxat */}
      <aside className="hidden min-h-0 flex-col border-r border-line bg-surface md:flex" aria-label="E’lonlar ro‘yxati">
        <div className="border-b border-line px-4 py-3.5">
          <h2 className="t-h3 flex items-center gap-2">
            {dealName(deal)}
            <span className="badge bg-sunken text-ink-2 tabular-nums">{items.length} ta e’lon</span>
          </h2>
          <p className="t-caption mt-1">E’lonni tanlang yoki xaritadagi narxni bosing.</p>
        </div>
        {items.length ? (
          <ul ref={list} className="min-h-0 flex-1 overflow-y-auto">
            {items.map((l) => {
              const on = active === l.code;
              return (
                <li key={l.code} data-code={l.code} className="border-b border-line">
                  <button
                    type="button"
                    onClick={() => select(l.code, true)}
                    aria-pressed={on}
                    className={`relative flex w-full gap-3 px-4 py-3 text-left transition-colors focus-visible:-outline-offset-2 ${on ? "bg-brand-50" : "hover:bg-canvas"}`}
                  >
                    {on && <span className="absolute inset-y-0 left-0 w-1 bg-brand" aria-hidden="true" />}
                    <span className="relative h-[4.5rem] w-24 shrink-0 overflow-hidden rounded-control bg-sunken">
                      <Photo src={l.thumb} alt="" seed={l.code} blurhash={l.blurhash} />
                      {l.is_featured && <ListingBadge kind="top" size="sm" className="absolute top-1 left-1" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <Price l={l} className="block text-[1.0625rem] leading-tight" />
                      <Facts l={l} className="mt-1" />
                      <span className="mt-0.5 line-clamp-1 text-[0.8125rem] text-ink-2">{l.title}</span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-ink-3">
                        <Icon name="map-pin" className="size-3.5" />
                        <span className="truncate">{l.mahalla ?? "G‘allaorol"}</span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="grid flex-1 place-items-center p-6 text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand">
                <Icon name="map-pin" className="size-7" strokeWidth={1.75} />
              </span>
              <p className="t-small mt-3">Bu bo‘limda xaritada ko‘rsatiladigan e’lon hozircha yo‘q.</p>
            </div>
          </div>
        )}
      </aside>

      <div className="relative isolate min-h-0">
        <LeafletMap pins={pins} activeId={active} onSelect={(id) => select(id)} me={me} flyTo={flyTo} fit deal={deal} />

        {/* yuqorida: bitim turi */}
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] flex flex-col items-start gap-2 md:right-16">
          <nav aria-label="Bitim turi" className="pointer-events-auto flex w-full rounded-[0.875rem] bg-surface p-1 shadow-raised md:w-auto">
            {DEALS.map((d) => {
              const on = deal === d.key;
              return (
                <Link
                  key={d.key}
                  href={d.key === "sale" ? "/xarita" : `/xarita?deal=${d.key}`}
                  aria-current={on ? "page" : undefined}
                  className={`inline-flex min-h-11 flex-1 items-center justify-center rounded-[0.625rem] px-5 text-sm font-bold transition-colors md:flex-none ${on ? "bg-brand text-white" : "text-ink-2 hover:bg-sunken hover:text-ink"}`}
                >
                  {d.name}
                </Link>
              );
            })}
          </nav>
          <p className="badge h-7 bg-surface px-2.5 text-ink-2 tabular-nums shadow-raised md:hidden" role="status">
            {items.length ? `${items.length} ta e’lon` : "Bu bo‘limda e’lon yo‘q"}
          </p>
        </div>

        {/* pastda: joylashuv tugmasi, xato, tanlangan e’lon. Leaflet mualliflik yozuvi ochiq qoladi */}
        <div className="pointer-events-none absolute inset-x-3 bottom-7 z-[600] flex flex-col items-end gap-2">
          {geoError && (
            <p role="alert" className="pointer-events-auto flex items-center gap-2 rounded-control bg-surface px-3 py-2.5 text-sm font-medium text-danger-ink shadow-raised">
              <Icon name="alert" className="size-4" />
              {geoError}
            </p>
          )}
          <button type="button" onClick={locate} disabled={locating} aria-busy={locating || undefined} className="btn pointer-events-auto bg-surface text-ink shadow-raised hover:bg-canvas disabled:opacity-100">
            {locating ? <span className="spinner text-brand" aria-hidden="true" /> : <Icon name="locate" className="size-[1.125rem] text-brand" />}
            Menga yaqin
          </button>

          {sel && (
            <article className="pointer-events-auto relative mx-auto flex w-full max-w-md gap-3 rounded-card bg-surface p-2.5 shadow-overlay has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-brand">
              <span className="relative h-[6.5rem] w-28 shrink-0 overflow-hidden rounded-control bg-sunken sm:w-32">
                <Photo src={sel.thumb} alt="" seed={sel.code} blurhash={sel.blurhash} eager />
                {sel.is_featured && <ListingBadge kind="top" size="sm" className="absolute top-1.5 left-1.5" />}
              </span>
              <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-9">
                <p className="flex flex-wrap items-center gap-1.5">
                  <DealBadge deal={dealOf(sel)} size="sm" />
                  <span className="text-xs text-ink-3">{categoryName(sel.category)}</span>
                </p>
                <Price l={sel} className="mt-1 block text-lg leading-tight" />
                <Facts l={sel} className="mt-1" />
                <h2 className="mt-0.5 line-clamp-1 text-[0.8125rem] text-ink-2">
                  <Link href={`/e/${sel.code}`} className="outline-none after:absolute after:inset-0">
                    {sel.title}
                  </Link>
                </h2>
                <p className="mt-auto flex items-center gap-1 pt-1 text-xs font-bold text-brand">
                  Batafsil ko‘rish
                  <Icon name="arrow-right" className="size-3.5" />
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Yopish"
                className="absolute top-0 right-0 z-[1] grid size-11 place-items-center rounded-full text-ink-2 hover:text-ink"
              >
                <span className="grid size-8 place-items-center rounded-full bg-sunken">
                  <Icon name="x" className="size-4" />
                </span>
              </button>
            </article>
          )}
        </div>
      </div>
    </div>
  );
}
