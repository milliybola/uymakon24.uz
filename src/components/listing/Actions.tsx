"use client";

import { useActionState, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { reportListing, type ReportState } from "@/app/listing-actions";
import { HeartIcon } from "@/components/FavoriteButton";
import { Icon } from "@/components/ui";
import { toggleFavorite, useFavorites } from "@/lib/favorites";
import { formatPhone } from "@/lib/site";
import { track } from "@/lib/track";

const tgUrl = (u: string) => `https://t.me/${u.replace(/^@/, "")}`;

type ContactProps = {
  code: number;
  phone: string;
  telegram: string;
  /** telefondagi pastki panel: raqam yashirilmaydi, bosilganda darhol qo‘ng‘iroq */
  compact?: boolean;
  /** sotilgan / ijaraga berilgan e’lon: tugmalar ishlaydi, lekin asosiy amal sifatida ajratilmaydi */
  closed?: boolean;
};

/** Raqam boshida yashirin: botlar o‘qiy olmaydi, bosilganda ochiladi. */
export function ContactButtons({ code, phone, telegram, compact = false, closed = false }: ContactProps) {
  const [shown, setShown] = useState(false);
  const pretty = formatPhone(phone);
  const masked = pretty.replace(/\d{2} \d{2}$/, "•• ••");
  const tel = `tel:${phone.replace(/[^\d+]/g, "")}`;
  const layout = compact ? "min-w-0 flex-1 px-3" : "btn-block px-3";
  const call = `btn btn-lg ${closed ? "btn-secondary" : "btn-primary"} ${layout}`;
  const tg = `btn btn-lg ${closed ? "btn-secondary" : "btn-telegram"} ${layout}`;

  return (
    <div className={compact ? "flex gap-2" : "grid gap-2.5"}>
      {phone &&
        (shown || compact ? (
          <a href={tel} onClick={() => track(code, "phone")} className={call}>
            <Icon name="phone" className="size-[1.125rem]" />
            {compact ? "Qo‘ng‘iroq" : <span className="tnum">{pretty}</span>}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              setShown(true);
              track(code, "phone");
            }}
            className={call}
          >
            <Icon name="phone" className="size-[1.125rem]" />
            <span className="tnum">{masked}</span>
            <span className={`rounded-md px-2 py-1 text-[0.8125rem] leading-none ${closed ? "bg-sunken text-ink-2" : "bg-brand-900/60"}`}>Ko‘rsatish</span>
          </button>
        ))}
      {telegram && (
        <a href={tgUrl(telegram)} onClick={() => track(code, "telegram")} target="_blank" rel="noopener" className={tg}>
          <Icon name="telegram" className="size-[1.125rem]" />
          {compact ? "Telegram" : "Telegram orqali yozish"}
        </a>
      )}
    </div>
  );
}

type ShareProps = {
  code: number;
  url: string;
  title: string;
  className?: string;
  /** berilsa, ikonka yonida matn chiqadi (aks holda faqat ikonkali tugma) */
  children?: React.ReactNode;
};

export function ShareButton({ code, url, title, className = "", children }: ShareProps) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={children ? undefined : "Ulashish"}
      className={className}
      onClick={async () => {
        const full = new URL(url, location.origin).toString();
        track(code, "share");
        if (navigator.share) {
          try {
            await navigator.share({ title, url: full });
          } catch {}
          return;
        }
        await navigator.clipboard?.writeText(full);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }}
    >
      <Icon name={copied ? "check" : "share"} className={`size-[1.125rem] ${copied ? "text-success" : ""}`} />
      {children && (copied ? "Nusxalandi" : children)}
      <span role="status" className="sr-only">
        {copied ? "Havola nusxalandi" : ""}
      </span>
    </button>
  );
}

/** Matnli "Saqlash" tugmasi (aloqa kartochkasida). Holat rasm ustidagi yurak bilan bir xil manbadan olinadi. */
export function SaveButton({ code, className = "" }: { code: number; className?: string }) {
  const on = useFavorites().includes(code);
  return (
    <button type="button" aria-pressed={on} onClick={() => toggleFavorite(code)} className={className}>
      <HeartIcon filled={on} />
      {on ? "Saqlangan" : "Saqlash"}
    </button>
  );
}

const REASONS = [
  ["sold", "Sotilgan yoki ijaraga berilgan"],
  ["wrong_price", "Narx noto‘g‘ri"],
  ["wrong_info", "Ma’lumot yoki rasmlar noto‘g‘ri"],
  ["fraud", "Firibgarlikka o‘xshaydi"],
  ["other", "Boshqa sabab"],
] as const;

export function ReportBox({ code }: { code: number }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [state, action, pending] = useActionState<ReportState, FormData>(reportListing, { ok: false, message: "" });
  return (
    <section className="card card-pad flex flex-wrap items-center gap-x-4 gap-y-3" aria-labelledby="report-title">
      <span className="grid size-11 shrink-0 place-items-center rounded-control bg-danger-soft text-danger-ink">
        <Icon name="flag" />
      </span>
      <div className="min-w-0 flex-1 basis-48">
        <h2 id="report-title" className="font-bold">
          E’lon bilan muammo bormi?
        </h2>
        <p className="t-small">Sotilgan, narx noto‘g‘ri yoki firibgarlik bo‘lsa, xabar bering.</p>
      </div>
      <button type="button" onClick={() => dlg.current?.showModal()} className="btn btn-danger-soft btn-sm max-sm:w-full">
        Shikoyat qilish
      </button>
      <dialog ref={dlg} aria-labelledby="report-dialog-title" className="m-auto w-[min(92vw,26rem)] rounded-panel bg-surface p-0 text-ink shadow-overlay backdrop:bg-slate-900/60">
        {state.ok ? (
          <div className="p-6 text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-success-ink">
              <Icon name="check" className="size-7" />
            </span>
            <p id="report-dialog-title" className="mt-4 font-semibold" role="status">
              {state.message}
            </p>
            <button type="button" onClick={() => dlg.current?.close()} className="btn btn-primary mt-5">
              Yopish
            </button>
          </div>
        ) : (
          <form action={action} className="grid gap-4 p-5">
            <div className="flex items-start justify-between gap-3">
              <h3 id="report-dialog-title" className="t-h3 pt-2">
                Shikoyat qilish
              </h3>
              <button type="button" onClick={() => dlg.current?.close()} aria-label="Yopish" className="btn btn-ghost btn-icon -mt-1 -mr-2 text-ink-2">
                <Icon name="x" />
              </button>
            </div>
            <input type="hidden" name="code" value={code} />
            <fieldset className="grid gap-2">
              <legend className="field-label">Sababni tanlang</legend>
              {REASONS.map(([v, t]) => (
                <label key={v} className="choice justify-start gap-3 text-left">
                  <input type="radio" name="reason" value={v} required className="size-[1.125rem] shrink-0 accent-brand" />
                  {t}
                </label>
              ))}
            </fieldset>
            <div>
              <label htmlFor="report-note" className="field-label">
                Izoh <span className="ml-1 font-normal text-ink-3">(ixtiyoriy)</span>
              </label>
              <textarea id="report-note" name="note" rows={3} maxLength={500} className="input" />
            </div>
            {state.message && (
              <p className="field-error mt-0" role="alert">
                <Icon name="alert" className="mt-px size-4" />
                <span>{state.message}</span>
              </p>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => dlg.current?.close()} className="btn btn-secondary">
                Bekor qilish
              </button>
              <button disabled={pending} aria-busy={pending || undefined} className="btn btn-danger">
                {pending && <span className="spinner" aria-hidden="true" />}
                {pending ? "Yuborilmoqda…" : "Yuborish"}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </section>
  );
}

/** Sahifa ochilganda bir marta "ko‘rish" yuboriladi */
export function ViewTracker({ code }: { code: number }) {
  useEffect(() => track(code, "view"), [code]);
  return null;
}

const noop = () => () => {};

/** Android’da e’lonni ilovada ochish. Ilova Play Market’ga chiqqach NEXT_PUBLIC_ANDROID_APP=1 qilinadi. */
export function OpenInApp({ code }: { code: number }) {
  const android = useSyncExternalStore(noop, () => /Android/i.test(navigator.userAgent), () => false);
  if (!android || process.env.NEXT_PUBLIC_ANDROID_APP !== "1") return null;
  const href = `intent://open/e/${code}#Intent;scheme=uymakon24;package=uz.uymakon24.app;end`;
  return (
    <a href={href} className="btn btn-secondary btn-block">
      <Icon name="smartphone" className="size-[1.125rem]" />
      Ilovada ochish
    </a>
  );
}
