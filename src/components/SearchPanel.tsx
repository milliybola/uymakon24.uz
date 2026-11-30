"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useRef, useTransition, type FormEvent, type ReactNode } from "react";

import { Button, CATEGORY_ICON, DEAL_ICON, Icon } from "@/components/ui";
import { CATEGORIES, DEALS } from "@/lib/format";
import { toHref, withDeal } from "@/lib/query";
import type { ListingQuery } from "@/lib/types";

const ROOMS = ["1", "2", "3", "4+"];

/** "1,5" yoki "250" (mln so‘m) → so‘m. Bo‘sh yoki noto‘g‘ri qiymat — filtr yo‘q. */
function mln(v: FormDataEntryValue | null) {
  const n = parseFloat(String(v ?? "").replace(/\s/g, "").replace(",", "."));
  return Number.isFinite(n) && n > 0 ? Math.round(Math.min(n, 999_999) * 1_000_000) : undefined;
}

const mlnValue = (v?: number) => (v ? String(v / 1e6).replace(".", ",") : "");

/**
 * Bosh sahifa qahramoni: to‘q yashil tasma (sarlavha) va uning ustiga chiqib turgan oq qidiruv kartochkasi.
 * Skeleton ham shu qobiqdan foydalanadi, shuning uchun yuklanganda sahifa "sakramaydi".
 */
export function HeroShell({ children }: { children: ReactNode }) {
  return (
    <>
      <div className="bg-brand-900 pt-6 pb-16 text-white sm:pt-10 sm:pb-20 lg:pt-12">
        <div className="container-page">
          <h1 className="t-display">G‘allaorolda uy, yer va do‘kon</h1>
          <p className="mt-3 hidden max-w-xl text-lg leading-snug text-brand-100 sm:block">
            Sotuv, ijara va kunlik ijara: barcha e’lonlar bitta joyda
          </p>
        </div>
      </div>
      <div className="container-page -mt-11 sm:-mt-14">
        <div className="rounded-card border border-line bg-surface p-3 shadow-raised sm:rounded-panel sm:p-4">{children}</div>
      </div>
    </>
  );
}

/** Bosh sahifadagi qidiruv: bitim turi, qidiruv qatori, toifalar va filtrlar. Holat URLda saqlanadi. */
export function SearchPanel({ query }: { query: ListingQuery }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const sheet = useRef<HTMLDialogElement>(null);
  const uid = useId();

  const go = (q: ListingQuery) => start(() => router.push(toHref(q), { scroll: false }));

  const rooms = new Set(query.rooms?.split(",") ?? []);
  const filters = (query.rooms ? 1 : 0) + (query.price_min || query.price_max ? 1 : 0);
  // filtr tashqaridan o‘zgarsa (chipni olib tashlash), boshqarilmaydigan maydonlar yangilanadi
  const formKey = `${query.rooms ?? ""}|${query.price_min ?? ""}|${query.price_max ?? ""}`;

  const lock = (on: boolean) => {
    document.documentElement.style.overflow = on ? "hidden" : "";
  };
  const openSheet = () => {
    sheet.current?.showModal();
    lock(true);
  };
  const closeSheet = () => sheet.current?.close();

  const applyFilters = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const r = ROOMS.filter((x) => fd.get(`r${x}`));
    go({ ...query, rooms: r.length ? r.join(",") : undefined, price_min: mln(fd.get("min")), price_max: mln(fd.get("max")) });
    closeSheet();
  };
  const clearFilters = () => {
    go({ ...query, rooms: undefined, price_min: undefined, price_max: undefined });
    closeSheet();
  };

  return (
    <HeroShell>
      <div className="grid gap-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-5">
        {/* 1. Bitim turi */}
        <nav aria-label="Bitim turi" className="segmented flex w-full lg:col-start-1 lg:row-start-1 lg:w-auto">
          {DEALS.map((d) => (
            <Link
              key={d.key}
              href={toHref(withDeal({ deal: query.deal, category: query.category }, d.key))}
              scroll={false}
              aria-current={query.deal === d.key ? "page" : undefined}
              className="segmented-item sm:px-5"
            >
              <Icon name={DEAL_ICON[d.key]} className="hidden size-4 min-[380px]:block" />
              {d.name}
            </Link>
          ))}
        </nav>

        {/* 2. Qidiruv */}
        <form
          role="search"
          className="flex gap-2 lg:col-span-2 lg:row-start-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            go({ ...query, q: v || undefined });
          }}
        >
          <div className="relative min-w-0 flex-1">
            <Icon name="search" className="pointer-events-none absolute top-1/2 left-3.5 hidden size-5 -translate-y-1/2 text-ink-3 sm:block" />
            <input
              name="q"
              type="search"
              defaultValue={query.q}
              key={query.q}
              aria-label="Qidiruv: mahalla, ko‘cha yoki e’lon raqami"
              placeholder="Mahalla, ko‘cha yoki e’lon raqami"
              className="input text-ellipsis sm:pl-11 [&::-webkit-search-cancel-button]:hidden"
              enterKeyHint="search"
              autoComplete="off"
              maxLength={80}
            />
          </div>
          <Button type="submit" loading={pending} aria-label="Qidirish" className="min-h-12 w-12 px-0 sm:w-auto sm:px-5">
            {!pending && <Icon name="search" className="size-5 sm:hidden" />}
            <span className="hidden sm:inline">Qidirish</span>
          </Button>
        </form>

        {/* 3. Toifalar (+ telefonda "Filtrlar" tugmasi) */}
        <div className="scroll-x -mx-3 items-center gap-2 px-3 sm:mx-0 sm:px-0 lg:col-start-2 lg:row-start-1 lg:justify-end">
          <button
            type="button"
            onClick={openSheet}
            aria-haspopup="dialog"
            className={`chip lg:hidden ${filters ? "border-brand bg-brand-50 text-brand-700" : ""}`}
          >
            <Icon name="sliders" className="size-4" />
            Filtrlar
            {filters > 0 && (
              <span className="tnum grid size-5 place-items-center rounded-full bg-brand text-xs font-bold text-white">
                <span className="sr-only">Qo‘llangan: </span>
                {filters}
              </span>
            )}
          </button>
          <span className="h-6 w-px shrink-0 bg-line lg:hidden" aria-hidden="true" />
          <Link href={toHref({ ...query, category: undefined })} scroll={false} aria-current={!query.category ? "true" : undefined} className="chip">
            Barchasi
          </Link>
          {CATEGORIES.filter((c) => query.deal === "sale" || c.slug !== "yer").map((c) => {
            const on = query.category === c.slug;
            return (
              <Link
                key={c.slug}
                href={toHref({ ...query, category: on ? undefined : c.slug })}
                scroll={false}
                aria-current={on ? "true" : undefined}
                className="chip"
              >
                <Icon name={CATEGORY_ICON[c.slug]} className="size-4" />
                {c.name}
              </Link>
            );
          })}
        </div>

        {/* 4. Kompyuterda filtrlar doim ko‘rinib turadi */}
        <form key={formKey} onSubmit={applyFilters} className="hidden items-center gap-x-6 border-t border-line pt-3 lg:col-span-2 lg:flex">
          <div role="group" aria-labelledby={`${uid}-rooms`} className="flex items-center gap-2">
            <span id={`${uid}-rooms`} className="mr-1 text-sm font-semibold text-ink-2">
              Xonalar
            </span>
            {ROOMS.map((r) => (
              <label key={r} className="choice min-w-11">
                <input
                  type="checkbox"
                  name={`r${r}`}
                  defaultChecked={rooms.has(r)}
                  className="sr-only"
                  onChange={(e) => e.currentTarget.form?.requestSubmit()}
                />
                {r}
              </label>
            ))}
          </div>
          <div role="group" aria-labelledby={`${uid}-price`} className="flex items-center gap-2">
            <span id={`${uid}-price`} className="mr-1 text-sm font-semibold text-ink-2">
              Narx, mln so‘m
            </span>
            <input name="min" inputMode="decimal" placeholder="dan" aria-label="Narx dan, mln so‘m" defaultValue={mlnValue(query.price_min)} className="input min-h-11 w-28 py-2" />
            <span className="text-ink-3" aria-hidden="true">
              –
            </span>
            <input name="max" inputMode="decimal" placeholder="gacha" aria-label="Narx gacha, mln so‘m" defaultValue={mlnValue(query.price_max)} className="input min-h-11 w-28 py-2" />
            <Button type="submit" variant="secondary">
              Qo‘llash
            </Button>
          </div>
          {filters > 0 && (
            <Button variant="ghost" icon="x" className="ml-auto" onClick={clearFilters}>
              Filtrlarni tozalash
            </Button>
          )}
        </form>
      </div>

      {/* Telefon va planshet: filtrlar oynasi (pastdan chiqadi) */}
      <dialog
        ref={sheet}
        aria-labelledby={`${uid}-title`}
        onClose={(e) => {
          lock(false);
          e.currentTarget.querySelector("form")?.reset();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) closeSheet();
        }}
        className="fixed inset-0 m-0 max-h-[90dvh] w-full max-w-none overflow-hidden rounded-t-panel bg-surface p-0 text-ink shadow-overlay backdrop:bg-slate-900/50 max-sm:top-auto sm:m-auto sm:h-fit sm:max-w-md sm:rounded-panel"
      >
        <form key={formKey} onSubmit={applyFilters} className="flex max-h-[90dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line py-2 pr-2 pl-4">
            <h2 id={`${uid}-title`} className="t-h3">
              Filtrlar
            </h2>
            <Button iconOnly variant="ghost" icon="x" aria-label="Yopish" className="text-ink-2" onClick={closeSheet} />
          </div>

          <div className="space-y-6 overflow-y-auto p-4">
            <fieldset>
              <legend className="field-label">Xonalar soni</legend>
              <div className="grid grid-cols-4 gap-2">
                {ROOMS.map((r) => (
                  <label key={r} className="choice min-h-12 text-base">
                    <input type="checkbox" name={`r${r}`} defaultChecked={rooms.has(r)} className="sr-only" />
                    {r}
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="field-label">Narx, mln so‘m</legend>
              <div className="grid grid-cols-2 gap-2">
                <input name="min" inputMode="decimal" placeholder="dan" aria-label="Narx dan, mln so‘m" defaultValue={mlnValue(query.price_min)} className="input" />
                <input name="max" inputMode="decimal" placeholder="gacha" aria-label="Narx gacha, mln so‘m" defaultValue={mlnValue(query.price_max)} className="input" />
              </div>
              <p className="field-hint">Masalan: 250 yoki 1,5</p>
            </fieldset>
          </div>

          <div className="flex gap-2 border-t border-line px-4 pt-3" style={{ paddingBottom: "max(0.75rem, var(--safe-b))" }}>
            <Button variant="secondary" size="lg" className="px-5" onClick={clearFilters}>
              Tozalash
            </Button>
            <Button type="submit" size="lg" className="flex-1">
              Ko‘rsatish
            </Button>
          </div>
        </form>
      </dialog>
    </HeroShell>
  );
}

export function SortSelect({ query }: { query: ListingQuery }) {
  const router = useRouter();
  return (
    <label className="flex shrink-0 items-center gap-2">
      <span className="hidden text-sm font-semibold text-ink-2 sm:inline">Saralash</span>
      <select
        aria-label="Saralash"
        value={query.sort ?? "new"}
        onChange={(e) => router.push(toHref({ ...query, sort: e.target.value === "new" ? undefined : (e.target.value as ListingQuery["sort"]) }), { scroll: false })}
        className="input min-h-11 w-auto py-2 text-sm font-semibold"
      >
        <option value="new">Eng yangilari</option>
        <option value="cheap">Avval arzonlari</option>
        <option value="expensive">Avval qimmatlari</option>
      </select>
    </label>
  );
}
