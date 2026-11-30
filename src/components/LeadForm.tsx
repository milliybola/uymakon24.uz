"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";

import { submitLead, type LeadState } from "@/app/actions";
import { Button, ButtonLink, CATEGORY_ICON, Field, Icon, Input, Notice, Textarea, type IconName } from "@/components/ui";
import type { CategorySlug } from "@/lib/types";

const INTENTS: { v: string; t: string; icon: IconName }[] = [
  { v: "sell", t: "Sotmoqchiman", icon: "tag" },
  { v: "rent_out", t: "Ijaraga bermoqchiman", icon: "key" },
  { v: "buy", t: "Sotib olmoqchiman", icon: "home" },
  { v: "rent", t: "Ijaraga olmoqchiman", icon: "search" },
];
const CATEGORIES: { v: CategorySlug; t: string }[] = [
  { v: "hovli", t: "Hovli / uy" },
  { v: "kvartira", t: "Kvartira" },
  { v: "yer", t: "Yer uchastkasi" },
  { v: "tijorat", t: "Do‘kon / tijorat" },
];

/** 9 ta raqamni "90 123 45 67" ko‘rinishiga keltiradi */
function maskPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("998") && d.length > 9) d = d.slice(3);
  d = d.slice(0, 9);
  return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ");
}

const initial: LeadState = { ok: false, message: "" };

export function LeadForm() {
  const [state, action, pending] = useActionState(submitLead, initial);
  const [intent, setIntent] = useState("sell");
  const [category, setCategory] = useState("hovli");
  const [phone, setPhone] = useState("");
  // Boshqariladigan maydonlar: xato qaytganda yozilgan matn o‘chib ketmaydi
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [note, setNote] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const err = state.errors ?? {};
  // Yer faqat sotiladi (backenddagi kategoriya qoidasiga mos)
  const cats = intent === "rent_out" || intent === "rent" ? CATEGORIES.filter((c) => c.v !== "yer") : CATEGORIES;

  // Javob kelganda: muvaffaqiyatda sarlavhaga, xatoda birinchi xato maydonga fokus
  useEffect(() => {
    if (state.ok) doneRef.current?.focus();
    else if (state.errors) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  if (state.ok) {
    return (
      <div className="card px-5 py-10 text-center sm:px-8 sm:py-14" role="status">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success">
          <Icon name="check-circle" className="size-9" strokeWidth={1.75} />
        </span>
        <h2 ref={doneRef} tabIndex={-1} className="t-h2 mt-5">
          Rahmat!
        </h2>
        <p className="t-lead mx-auto mt-2 max-w-sm">{state.message}</p>
        <p className="t-small mx-auto mt-2 max-w-sm">Telefoningiz yoqilgan bo‘lsin: sizga shu raqam orqali qo‘ng‘iroq qilamiz.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/" variant="secondary" icon="search">
            E’lonlarni ko‘rish
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} className="card card-pad space-y-5 sm:p-7" noValidate aria-labelledby="lead-title">
      <div>
        <h2 id="lead-title" className="t-h2">
          Ariza
        </h2>
        <p className="t-small mt-1">1 daqiqa vaqt oladi. Bepul.</p>
      </div>

      <Field as="fieldset" label="Maqsadingiz" error={err.intent}>
        <div className="grid grid-cols-2 gap-2">
          {INTENTS.map((i) => (
            <label key={i.v} className="choice h-auto min-h-14 justify-start gap-2.5 px-3 py-2 text-left leading-tight">
              <input
                type="radio"
                name="intent"
                value={i.v}
                checked={intent === i.v}
                onChange={() => {
                  setIntent(i.v);
                  if ((i.v === "rent" || i.v === "rent_out") && category === "yer") setCategory("hovli");
                }}
                className="sr-only"
              />
              <Icon name={i.icon} className="size-5" />
              {i.t}
            </label>
          ))}
        </div>
      </Field>

      <Field as="fieldset" label="Mulk turi" error={err.category}>
        <div className="grid grid-cols-2 gap-2">
          {cats.map((c) => (
            <label key={c.v} className="choice justify-start px-3 text-left">
              <input type="radio" name="category" value={c.v} checked={category === c.v} onChange={() => setCategory(c.v)} className="sr-only" />
              <Icon name={CATEGORY_ICON[c.v]} className="size-[1.125rem]" />
              {c.t}
            </label>
          ))}
        </div>
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ismingiz" htmlFor="lead-name" error={err.name}>
          <Input id="lead-name" name="name" autoComplete="name" maxLength={80} placeholder="Masalan, Akmal" value={name} onChange={(e) => setName(e.target.value)} invalid={!!err.name} />
        </Field>
        <Field label="Telefon raqam" htmlFor="lead-phone" error={err.phone}>
          <div className={`input flex items-center gap-2 focus-within:border-brand focus-within:ring-3 focus-within:ring-brand/20 ${err.phone ? "border-danger focus-within:border-danger focus-within:ring-danger/20" : ""}`}>
            <span className="tnum font-semibold text-ink-2" aria-hidden="true">
              +998
            </span>
            <input
              id="lead-phone"
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="90 123 45 67"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
              aria-invalid={err.phone ? true : undefined}
              aria-describedby={err.phone ? "lead-phone-err" : undefined}
              className="tnum w-full min-w-0 bg-transparent outline-none placeholder:text-slate-400"
            />
          </div>
        </Field>
      </div>

      <Field label="Mahalla yoki manzil" htmlFor="lead-location" optional error={err.location}>
        <Input id="lead-location" name="location" maxLength={120} placeholder="Masalan, Markaz mahallasi" value={location} onChange={(e) => setLocation(e.target.value)} invalid={!!err.location} />
      </Field>
      <Field label="Qo‘shimcha ma’lumot" htmlFor="lead-note" optional error={err.note}>
        <Textarea id="lead-note" name="note" rows={3} maxLength={1000} placeholder="Xonalar soni, maydoni, taxminiy narxi…" className="resize-none" value={note} onChange={(e) => setNote(e.target.value)} invalid={!!err.note} />
      </Field>

      {/* bot tuzog‘i */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {state.message && !state.ok && <Notice tone="danger">{state.message}</Notice>}

      <div>
        <Button type="submit" size="lg" block loading={pending}>
          {pending ? "Yuborilmoqda…" : "Ariza qoldirish"}
        </Button>
        <p className="t-caption mt-3 flex items-start gap-1.5">
          <Icon name="shield" className="size-4" />
          <span>
            Raqamingiz faqat siz bilan bog‘lanish uchun ishlatiladi. Yuborish orqali{" "}
            <Link href="/maxfiylik" className="link font-medium underline">
              maxfiylik siyosati
            </Link>
            ga rozilik bildirasiz.
          </span>
        </p>
      </div>
    </form>
  );
}
