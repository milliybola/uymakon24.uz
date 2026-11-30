"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { deleteListing, logout, setListingStatus } from "@/app/account-actions";
import { Photo } from "@/components/Photo";
import { Button, ButtonLink, DealBadge, EmptyState, Icon, Notice, StatusChip, type IconName } from "@/components/ui";
import { categoryName, dealOf, priceText } from "@/lib/format";
import type { MyListing, MyListingStatus } from "@/lib/types";

type Result = { ok: boolean; error?: string };
type Confirm = { title: string; text: string; confirm: string; icon: IconName; danger?: boolean; run: () => Promise<Result> };

type FilterKey = "all" | "active" | "pending" | "rejected" | "draft" | "hidden" | "closed";
const FILTERS: { key: FilterKey; label: string; match: (s: MyListingStatus) => boolean }[] = [
  { key: "all", label: "Barchasi", match: () => true },
  { key: "active", label: "Faol", match: (s) => s === "active" },
  { key: "pending", label: "Tekshiruvda", match: (s) => s === "pending" },
  { key: "rejected", label: "Rad etilgan", match: (s) => s === "rejected" },
  { key: "draft", label: "Qoralama", match: (s) => s === "draft" },
  { key: "hidden", label: "Yashirilgan", match: (s) => s === "hidden" },
  { key: "closed", label: "Yopilgan", match: (s) => s === "sold" || s === "rented" },
];

/** Holat ostidagi qisqa izoh: egasi keyin nima bo‘lishini bilsin */
const STATUS_NOTE: Partial<Record<MyListingStatus, string>> = {
  draft: "Hali yuborilmagan. Davom ettirib, tekshiruvga yuboring.",
  pending: "Moderator tekshirmoqda. Natija Telegram’da keladi.",
  hidden: "Saytda ko‘rinmaydi. Istalgan payt qayta ochishingiz mumkin.",
};

export function MyListings({ items, name, justSubmitted }: { items: MyListing[]; name: string; justSubmitted: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");
  const [dialog, setDialog] = useState<Confirm | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (dialog && d && !d.open) d.showModal();
  }, [dialog]);

  const closeDialog = () => {
    dialogRef.current?.close();
    setDialog(null);
    setError("");
    opener.current?.focus();
  };

  const ask = (c: Confirm) => {
    opener.current = document.activeElement as HTMLElement | null;
    setError("");
    setDialog(c);
  };

  /** Amalni bajarish. Tasdiq oynasidan chaqirilsa, xato oynaning ichida ko‘rsatiladi. */
  const act = (key: string, fn: () => Promise<Result>, fromDialog = false) => {
    setError("");
    setBusy(key);
    start(async () => {
      const r = await fn().catch((): Result => ({ ok: false }));
      setBusy(null);
      if (!r.ok) setError(r.error ?? "Bajarib bo‘lmadi. Qayta urinib ko‘ring.");
      else if (fromDialog) closeDialog();
      router.refresh();
    });
  };

  const counts = Object.fromEntries(FILTERS.map((f) => [f.key, items.filter((l) => f.match(l.status)).length])) as Record<FilterKey, number>;
  const tabs = FILTERS.filter((f) => f.key === "all" || counts[f.key] > 0);
  const activeFilter = counts[filter] > 0 ? filter : "all";
  const shown = items.filter((l) => FILTERS.find((f) => f.key === activeFilter)!.match(l.status));
  const live = items.filter((l) => l.status === "active");
  const stats: { icon: IconName; label: string; value: number }[] = [
    { icon: "check-circle", label: "Faol e’lon", value: live.length },
    { icon: "eye", label: "Ko‘rishlar", value: live.reduce((s, l) => s + (l.views_count || 0), 0) },
    { icon: "phone", label: "Qo‘ng‘iroqlar", value: live.reduce((s, l) => s + (l.phone_clicks || 0), 0) },
  ];

  return (
    <div className="mx-auto max-w-3xl">
      <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="t-h1">Mening e’lonlarim</h1>
          <p className="t-small tnum mt-1 flex items-center gap-1.5">
            <Icon name="user" className="size-4 text-ink-3" />
            <span className="truncate">{name}</span>
          </p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
          <ButtonLink href="/elon-berish" icon="plus" className="flex-1 sm:flex-none">
            Yangi e’lon
          </ButtonLink>
          <form action={logout}>
            <Button type="submit" variant="secondary" icon="logout">
              Chiqish
            </Button>
          </form>
        </div>
      </header>

      {justSubmitted && (
        <Notice tone="success" icon="clock" title="E’lon tekshiruvga yuborildi." className="mt-5">
          Moderator ko‘rib chiqadi: natija Telegram’da keladi. Tasdiqlangach, e’lon saytda chiqadi.
        </Notice>
      )}

      {items.length === 0 ? (
        <EmptyState
          className="mt-6"
          icon="home"
          title="Hali e’lon bermagansiz"
          text="Uyingiz, yeringiz yoki do‘koningizni bepul e’lon qiling. Bir necha daqiqa vaqt oladi: rasm, narx va telefon raqam kifoya. Moderator tekshirgach, e’lon saytda chiqadi."
          action={
            <ButtonLink href="/elon-berish" size="lg" icon="plus">
              Birinchi e’lonni berish
            </ButtonLink>
          }
        />
      ) : (
        <>
          <dl className="mt-5 grid grid-cols-3 divide-x divide-line rounded-card border border-line bg-surface">
            {stats.map((s) => (
              <div key={s.label} className="min-w-0 px-3 py-3 sm:px-5 sm:py-4">
                <dt className="t-caption flex items-center gap-1.5">
                  <Icon name={s.icon} className="hidden size-4 sm:block" />
                  <span className="truncate">{s.label}</span>
                </dt>
                <dd className="tnum mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">{s.value.toLocaleString("ru-RU")}</dd>
              </div>
            ))}
          </dl>

          {tabs.length > 2 && (
            <div role="group" aria-label="Holat bo‘yicha saralash" className="scroll-x -mx-4 mt-4 gap-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
              {tabs.map((f) => (
                <button key={f.key} type="button" className="chip" aria-pressed={activeFilter === f.key} onClick={() => setFilter(f.key)}>
                  {f.label}
                  <span className="tnum font-normal opacity-80">{counts[f.key]}</span>
                </button>
              ))}
            </div>
          )}

          {error && !dialog && (
            <Notice tone="danger" className="mt-4">
              {error}
            </Notice>
          )}

          <ul className="mt-4 space-y-3">
            {shown.map((l) => {
              const closeTo = l.deal_type === "sale" ? "sold" : "rented";
              const closeLabel = l.deal_type === "sale" ? "Sotildi" : "Ijaraga berildi";
              const titleText = l.title || "Sarlavhasiz e’lon";
              return (
                <li key={l.code} className="card card-pad">
                  <div className="flex gap-3 sm:gap-4">
                    <div className={`relative h-[5.25rem] w-28 shrink-0 overflow-hidden rounded-control sm:h-[6.75rem] sm:w-36 ${l.status === "sold" || l.status === "rented" ? "grayscale" : ""}`}>
                      <Photo src={l.images[0]?.thumb ?? l.thumb} alt="" seed={l.code} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusChip status={l.status} />
                        <span className="t-caption tnum">#{l.code}</span>
                      </div>
                      <p className="price mt-1.5 text-lg leading-tight sm:text-xl">{l.price ? priceText(l as never) : <span className="text-base font-semibold text-ink-3">Narx kiritilmagan</span>}</p>
                      <h2 className="mt-0.5 line-clamp-2 text-wrap text-[0.9375rem] leading-snug font-medium text-ink-2 sm:line-clamp-1">{titleText}</h2>
                      <div className="mt-1.5 hidden flex-wrap items-center gap-x-3 gap-y-1 sm:flex">
                        <DealBadge deal={dealOf(l)} size="sm" />
                        <span className="t-caption">{categoryName(l.category)}</span>
                        {l.status === "active" && <Stats l={l} />}
                      </div>
                    </div>
                  </div>

                  {l.status === "active" && (
                    <div className="mt-3 sm:hidden">
                      <Stats l={l} />
                    </div>
                  )}
                  {STATUS_NOTE[l.status] && <p className="t-small mt-3">{STATUS_NOTE[l.status]}</p>}
                  {l.status === "rejected" && (
                    <Notice tone="danger" title="Rad etish sababi" className="mt-3">
                      {l.reject_reason || "Moderator sababni ko‘rsatmagan."}
                      <span className="mt-1 block">Kamchilikni tuzatib, qayta yuborsangiz, e’lon yana tekshiriladi.</span>
                    </Notice>
                  )}

                  <div className="divider mt-3.5 flex flex-wrap items-center gap-2 pt-3.5">
                    {l.status === "active" && (
                      <ButtonLink href={`/e/${l.code}`} variant="secondary" size="sm" icon="eye" aria-label={`Ko‘rish: ${titleText}`}>
                        Ko‘rish
                      </ButtonLink>
                    )}
                    {!["sold", "rented"].includes(l.status) && (
                      <ButtonLink
                        href={`/elon-berish/${l.code}`}
                        variant={l.status === "draft" || l.status === "rejected" ? "primary" : "secondary"}
                        size="sm"
                        icon={l.status === "draft" ? undefined : "pencil"}
                        iconRight={l.status === "draft" ? "arrow-right" : undefined}
                        aria-label={`${l.status === "draft" ? "Davom ettirish" : l.status === "rejected" ? "Tuzatib, qayta yuborish" : "Tahrirlash"}: ${titleText}`}
                      >
                        {l.status === "draft" ? "Davom ettirish" : l.status === "rejected" ? "Tuzatib, qayta yuborish" : "Tahrirlash"}
                      </ButtonLink>
                    )}
                    {l.status === "active" && (
                      <>
                        <Button
                          variant="secondary"
                          size="sm"
                          icon="check"
                          disabled={pending}
                          onClick={() =>
                            ask({
                              title: l.deal_type === "sale" ? "Mulk sotildimi?" : "Mulk ijaraga berildimi?",
                              text: `“${titleText}” e’loni yopiladi va saytda “${l.deal_type === "sale" ? "Sotilgan" : "Ijaraga berilgan"}” deb ko‘rsatiladi. Yopilgan e’lonni tahrirlab yoki qayta ochib bo‘lmaydi.`,
                              confirm: `Ha, ${closeLabel.toLowerCase()}`,
                              icon: "check-circle",
                              run: () => setListingStatus(l.code, closeTo),
                            })
                          }
                        >
                          {closeLabel}
                        </Button>
                        <Button variant="secondary" size="sm" icon="eye-off" disabled={pending} loading={busy === `hide${l.code}`} onClick={() => act(`hide${l.code}`, () => setListingStatus(l.code, "hidden"))}>
                          Yashirish
                        </Button>
                      </>
                    )}
                    {l.status === "hidden" && (
                      <Button variant="secondary" size="sm" icon="play" disabled={pending} loading={busy === `restore${l.code}`} onClick={() => act(`restore${l.code}`, () => setListingStatus(l.code, "restore"))}>
                        Qayta ochish
                      </Button>
                    )}
                    <Button
                      variant="danger-soft"
                      size="sm"
                      icon="trash"
                      className="ml-auto"
                      disabled={pending}
                      aria-label={`O‘chirish: ${titleText}`}
                      onClick={() =>
                        ask({
                          title: "E’lon o‘chirilsinmi?",
                          text: `“${titleText}” e’loni rasmlari bilan butunlay o‘chiriladi. Buni qaytarib bo‘lmaydi.`,
                          confirm: "Ha, o‘chirish",
                          icon: "trash",
                          danger: true,
                          run: () => deleteListing(l.code),
                        })
                      }
                    >
                      O‘chirish
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* Tasdiqlash oynasi: <dialog> fokusni ichida ushlaydi, Escape bilan yopiladi */}
      <dialog
        ref={dialogRef}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-panel bg-surface p-0 text-ink shadow-overlay backdrop:bg-slate-900/55"
        onCancel={(e) => {
          e.preventDefault();
          if (!pending) closeDialog();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !pending) closeDialog();
        }}
      >
        {dialog && (
          <div className="p-5 sm:p-6">
            <span className={`grid size-12 place-items-center rounded-full ${dialog.danger ? "bg-danger-soft text-danger-ink" : "bg-brand-50 text-brand"}`}>
              <Icon name={dialog.icon} className="size-6" />
            </span>
            <h2 id="confirm-title" className="t-h3 mt-4 text-xl">
              {dialog.title}
            </h2>
            <p id="confirm-text" className="t-small mt-2 text-[0.9375rem] leading-relaxed">
              {dialog.text}
            </p>
            {error && (
              <Notice tone="danger" className="mt-4">
                {error}
              </Notice>
            )}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button variant="secondary" autoFocus disabled={pending} onClick={closeDialog}>
                Bekor qilish
              </Button>
              <Button variant={dialog.danger ? "danger" : "primary"} loading={pending} onClick={() => act("dialog", dialog.run, true)}>
                {dialog.confirm}
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

function Stats({ l }: { l: MyListing }) {
  return (
    <span className="t-caption tnum inline-flex items-center gap-3">
      <span className="inline-flex items-center gap-1">
        <Icon name="eye" className="size-4" />
        {l.views_count} <span className="sm:hidden">marta ko‘rildi</span>
        <span className="hidden sm:inline">ko‘rish</span>
      </span>
      <span className="inline-flex items-center gap-1">
        <Icon name="phone" className="size-4" />
        {l.phone_clicks} qo‘ng‘iroq
      </span>
    </span>
  );
}
