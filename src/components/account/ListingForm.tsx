"use client";

/* eslint-disable @next/next/no-img-element -- yuklangan rasmlar backenddan tayyor o‘lchamda */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { deleteImage, saveListing, submitListing, uploadImage } from "@/app/account-actions";
import { PickMap } from "@/components/map";
import { Button, CATEGORY_ICON, Checkbox, DEAL_ICON, DealBadge, Field, FieldError, Icon, Input, Notice, Select, Textarea } from "@/components/ui";
import { CATEGORIES, categoryName, money } from "@/lib/format";
import type { CategorySlug, Deal, ListingInput, Mahalla, MyListing } from "@/lib/types";

type Img = { id: number; thumb: string; busy?: boolean };
type Failed = { key: number; file: File; error: string };

const RENOVATION = [
  ["none", "Ta’mirsiz"],
  ["cosmetic", "Kosmetik"],
  ["euro", "Yevro"],
  ["new", "Yangi qurilgan"],
] as const;
const AMENITIES = [
  ["gas", "Gaz"],
  ["water", "Suv"],
  ["electricity", "Svet"],
  ["sewage", "Kanalizatsiya"],
  ["furnished", "Mebelli"],
  ["documents", "Hujjatlari bor"],
] as const;
type NumKey = "rooms" | "area_m2" | "land_area_sotix" | "floor" | "total_floors";
/** Kategoriyaga qarab ko‘rinadigan maydonlar (backend ham tekshiradi) */
const FIELDS: Record<CategorySlug, NumKey[]> = {
  hovli: ["rooms", "area_m2", "land_area_sotix", "total_floors"],
  kvartira: ["rooms", "area_m2", "floor", "total_floors"],
  yer: ["land_area_sotix"],
  tijorat: ["area_m2", "floor"],
};
const LABEL: Record<NumKey, string> = { rooms: "Xonalar", area_m2: "Maydon, m²", land_area_sotix: "Yer, sotix", floor: "Qavat", total_floors: "Jami qavat" };
const UNIT: Record<NumKey, string> = { rooms: "xona", area_m2: "m²", land_area_sotix: "sotix", floor: "-qavat", total_floors: "qavatli" };
const MAX_SIDE = 1600;
const MAX_IMAGES = 15;

const DEAL_OPTIONS: { key: Deal; title: string; text: string; tint: string }[] = [
  { key: "sale", title: "Sotaman", text: "Uy, yer yoki do‘konni sotish", tint: "bg-sale-soft text-sale" },
  { key: "rent", title: "Ijaraga beraman", text: "Oyma-oy ijaraga berish", tint: "bg-rent-soft text-rent" },
  { key: "daily", title: "Kunlik ijara", text: "Kunbay ijaraga berish", tint: "bg-daily-soft text-daily" },
];
const CATEGORY_HINT: Record<CategorySlug, string> = { hovli: "Hovli, uy", kvartira: "Ko‘p qavatli uyda", yer: "Uchastka", tijorat: "Do‘kon, ofis, bino" };

const STEPS = [
  { short: "Turi", title: "Nima e’lon qilasiz?", text: "Bitim turi va mulk turini tanlang." },
  { short: "Narx", title: "Sarlavha va narx", text: "Xaridor ro‘yxatda birinchi shularni ko‘radi." },
  { short: "Tafsilot", title: "Mulk haqida", text: "Qancha ko‘p ma’lumot bo‘lsa, shuncha kam savol va ko‘p qo‘ng‘iroq." },
  { short: "Rasmlar", title: "Rasmlar", text: "Rasmli e’lonlarga ancha ko‘p qo‘ng‘iroq qilinadi." },
  { short: "Manzil", title: "Manzil va aloqa", text: "Mulk qayerda va siz bilan qanday bog‘lanish mumkin." },
  { short: "Yuborish", title: "Tekshirib, yuboring", text: "Hammasi to‘g‘rimi? Xato bo‘lsa, o‘sha bo‘limni o‘zgartiring." },
] as const;
const LAST = STEPS.length;
/** Xato qaysi qadamdagi maydonga tegishli (backend xatosi kelganda o‘sha qadam ochiladi) */
const STEP_OF: Record<string, number> = {
  deal_type: 1,
  rent_period: 1,
  category: 1,
  title: 2,
  price: 2,
  currency: 2,
  is_negotiable: 2,
  rooms: 3,
  area_m2: 3,
  land_area_sotix: 3,
  floor: 3,
  total_floors: 3,
  attributes: 3,
  description: 3,
  image: 4,
  mahalla: 5,
  address: 5,
  lat: 5,
  lng: 5,
  contact_name: 5,
  phone: 5,
  telegram_username: 5,
};

const dealOf = (l?: MyListing | null): Deal => (!l ? "sale" : l.deal_type === "sale" ? "sale" : l.rent_period === "daily" ? "daily" : "rent");
const n = (v: string) => (v.trim() === "" ? null : Number(v.replace(",", ".").replace(/\s/g, "")));

/** Rasmni brauzerda kichraytirish (yuklash tez bo‘lsin, hajm cheklovidan oshmasin) */
async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.85));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // masalan HEIC: brauzer ochmasa, asl fayl yuboriladi
  }
}

export function ListingForm({ initial, mahallas, phone }: { initial?: MyListing | null; mahallas: Mahalla[]; phone: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  /** stepper orqali o‘tish mumkin bo‘lgan eng uzoq qadam (mavjud e’londa hammasi ochiq) */
  const [maxStep, setMaxStep] = useState(initial ? LAST : 1);
  const [code, setCode] = useState<number | null>(initial?.code ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errTick, setErrTick] = useState(0);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const [uploading, setUploading] = useState(0);
  const [failed, setFailed] = useState<Failed[]>([]);
  const [skipped, setSkipped] = useState(0);
  const [images, setImages] = useState<Img[]>((initial?.images ?? []).map((i) => ({ id: (i as unknown as { id: number }).id, thumb: i.thumb })));
  const seq = useRef(0);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [deal, setDeal] = useState<Deal>(dealOf(initial));
  const [category, setCategory] = useState<CategorySlug>(initial?.category ?? "hovli");
  const [f, setF] = useState(() => ({
    title: initial?.title ?? "",
    price: initial?.price ? String(initial.price) : "",
    currency: initial?.currency ?? "UZS",
    is_negotiable: initial?.is_negotiable ?? false,
    rooms: initial?.rooms != null ? String(initial.rooms) : "",
    area_m2: initial?.area_m2 != null ? String(initial.area_m2) : "",
    land_area_sotix: initial?.land_area_sotix != null ? String(initial.land_area_sotix) : "",
    floor: initial?.floor != null ? String(initial.floor) : "",
    total_floors: initial?.total_floors != null ? String(initial.total_floors) : "",
    description: initial?.description ?? "",
    mahalla: initial?.mahalla ?? null,
    address: initial?.address ?? "",
    contact_name: initial?.contact_name ?? "",
    phone: initial?.phone ?? phone,
    telegram_username: initial?.telegram_username ?? "",
  }));
  const [attrs, setAttrs] = useState<Record<string, boolean | string>>(initial?.attributes ? { ...(initial.attributes as Record<string, boolean | string>) } : {});
  const [point, setPoint] = useState<[number, number] | null>(initial?.lat != null && initial?.lng != null ? [Number(initial.lat), Number(initial.lng)] : null);
  const set = (k: keyof typeof f, v: string | boolean | number | null) => setF((x) => ({ ...x, [k]: v }));
  const isDraft = !initial || initial.status === "draft";
  const willSubmit = isDraft || initial?.status === "rejected";
  const priceNum = Number(f.price.replace(/\D/g, "")) || 0;
  const perText = deal === "rent" ? "/oy" : deal === "daily" ? "/kun" : "";

  // Qadam almashganda sarlavhaga fokus (ekran o‘quvchi yangi qadamni e’lon qiladi) va sahifa boshiga qaytish
  const shownStep = useRef(step);
  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    window.scrollTo({ top: 0 });
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);
  // Xato chiqqanda birinchi xato maydonga fokus
  useEffect(() => {
    if (errTick) formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errTick]);

  const goTo = (s: number) => {
    setStep(s);
    setMaxStep((m) => Math.max(m, s));
  };

  /** Xatolarni ko‘rsatish; joriy qadamda ko‘rinmaydigan maydon xatosi bo‘lsa, o‘sha qadamga o‘tish */
  const fail = (e: Record<string, string>) => {
    setErrors(e);
    const steps = Object.keys(e)
      .map((k) => STEP_OF[k])
      .filter(Boolean);
    if (steps.length && !steps.includes(step)) goTo(Math.min(...steps));
    setErrTick((t) => t + 1);
  };

  const input = (): ListingInput => {
    const fields = FIELDS[category];
    const num = (k: (typeof fields)[number]) => (fields.includes(k) ? n(f[k]) : null);
    return {
      deal_type: deal === "sale" ? "sale" : "rent",
      rent_period: deal === "sale" ? "" : deal === "daily" ? "daily" : "monthly",
      category,
      title: f.title.trim(),
      description: f.description.trim(),
      price: Number(f.price.replace(/\D/g, "")) || 0,
      currency: f.currency as ListingInput["currency"],
      is_negotiable: f.is_negotiable,
      mahalla: f.mahalla,
      address: f.address.trim(),
      lat: point?.[0] ?? null,
      lng: point?.[1] ?? null,
      rooms: num("rooms"),
      area_m2: num("area_m2"),
      land_area_sotix: num("land_area_sotix"),
      floor: num("floor"),
      total_floors: num("total_floors"),
      attributes: category === "yer" ? Object.fromEntries(Object.entries(attrs).filter(([k]) => k !== "renovation" && k !== "furnished")) : attrs,
      contact_name: f.contact_name.trim(),
      phone: f.phone.trim(),
      telegram_username: f.telegram_username.trim().replace(/^@/, ""),
    };
  };

  /** Sarlavha va narxni tekshirish, so‘ng qoralamani saqlash */
  const save = (next: () => void | Promise<void>) => {
    const e: Record<string, string> = {};
    if (f.title.trim().length < 5) e.title = "Sarlavha kamida 5 ta harf.";
    if (!(Number(f.price.replace(/\D/g, "")) > 0)) e.price = "Narxni kiriting.";
    if (Object.keys(e).length) return fail(e);
    setErrors({});
    start(async () => {
      const r = await saveListing(code, input());
      if (r.errors) return fail(r.errors);
      setCode(r.code!);
      setSaved(true);
      await next();
    });
  };

  const upload = async (file: File) => {
    const fd = new FormData();
    fd.set("image", await shrink(file));
    const r = await uploadImage(code!, fd).catch(() => ({ image: undefined, error: "Rasmni yuklab bo‘lmadi." }));
    setUploading((u) => u - 1);
    if (r.image) {
      const img = r.image;
      setImages((x) => [...x, { id: img.id, thumb: img.thumb }]);
    } else setFailed((x) => [...x, { key: ++seq.current, file, error: r.error ?? "Rasmni yuklab bo‘lmadi." }]);
  };

  const clearImageError = () =>
    setErrors((e) => {
      const rest = { ...e };
      delete rest.image;
      return rest;
    });

  const addFiles = async (files: File[]) => {
    if (!files.length || !code) return;
    const list = files.slice(0, Math.max(0, MAX_IMAGES - images.length - uploading));
    clearImageError();
    setSkipped(files.length - list.length);
    setUploading((u) => u + list.length);
    for (const file of list) await upload(file);
  };

  const retry = (item: Failed) => {
    setFailed((x) => x.filter((y) => y.key !== item.key));
    setUploading((u) => u + 1);
    void upload(item.file);
  };

  const removeImage = async (id: number) => {
    clearImageError();
    setImages((x) => x.map((y) => (y.id === id ? { ...y, busy: true } : y)));
    const r = await deleteImage(code!, id).catch(() => ({ ok: false }));
    if (r.ok) return setImages((x) => x.filter((y) => y.id !== id));
    setImages((x) => x.map((y) => (y.id === id ? { ...y, busy: false } : y)));
    setErrors((e) => ({ ...e, image: "Rasmni o‘chirib bo‘lmadi. Qayta urinib ko‘ring." }));
  };

  const finish = () =>
    save(async () => {
      if (!images.length) return fail({ image: "Kamida bitta rasm qo‘shing." });
      if (willSubmit) {
        const r = await submitListing(code!);
        if (!r.ok) return setErrors({ detail: r.error ?? "Yuborib bo‘lmadi." });
      }
      router.push("/mening-elonlarim?yuborildi=1");
      router.refresh();
    });

  /** Asosiy tugma: keyingi qadam yoki yuborish */
  const primary = () => {
    if (pending) return;
    if (step === LAST) return finish();
    const next = () => goTo(step + 1);
    // 1-qadamda hali sarlavha va narx yo‘q: qoralama 2-qadamdan boshlab saqlanadi
    if (step === 1 && code === null) return next();
    if (step === 4) {
      if (uploading > 0) return;
      if (!images.length) return fail({ image: "Kamida bitta rasm qo‘shing." });
      return next();
    }
    save(next);
  };

  const unknownErrors = Object.entries(errors).filter(([k]) => !(k in STEP_OF) && k !== "detail" && k !== "non_field_errors");
  const formError = errors.detail || errors.non_field_errors || unknownErrors.map(([, v]) => v).join(" ");
  const meta = STEPS[step - 1];
  const submitLabel = willSubmit ? "Tekshiruvga yuborish" : "Saqlash";
  const mahallaName = mahallas.find((m) => m.id === f.mahalla)?.name;

  /** compact — telefondagi pastki panel: "Orqaga" faqat ikonka, asosiy tugma butun kenglikda */
  const buttons = (compact: boolean) => (
    <>
      {step > 1 &&
        (compact ? (
          <Button variant="secondary" size="lg" icon="arrow-left" iconOnly className="size-13" aria-label="Orqaga" onClick={() => setStep(step - 1)} disabled={pending} />
        ) : (
          <Button variant="secondary" size="lg" icon="arrow-left" onClick={() => setStep(step - 1)} disabled={pending}>
            Orqaga
          </Button>
        ))}
      {step < LAST ? (
        <Button type="submit" size="lg" className="min-w-0 flex-1" iconRight="arrow-right" loading={pending} disabled={step === 4 && uploading > 0}>
          {pending ? "Saqlanmoqda…" : "Davom etish"}
        </Button>
      ) : (
        <Button type="submit" size="lg" className="min-w-0 flex-1" icon={willSubmit ? "check" : undefined} loading={pending} disabled={uploading > 0}>
          {pending ? (willSubmit ? "Yuborilmoqda…" : "Saqlanmoqda…") : submitLabel}
        </Button>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-2xl pb-24 md:pb-0">
      <header>
        {initial && (
          <Link href="/mening-elonlarim" className="link -mt-2 mb-1 inline-flex min-h-11 items-center gap-1 text-sm">
            <Icon name="arrow-left" className="size-4" />
            Mening e’lonlarim
          </Link>
        )}
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
          <h1 className="t-h1">{initial ? "E’lonni tahrirlash" : "Yangi e’lon"}</h1>
          <p className="t-caption flex items-center gap-1" role="status">
            {saved && (
              <>
                <Icon name="check-circle" className="size-4 text-success" />
                {isDraft ? "Qoralama saqlandi" : "O‘zgarishlar saqlandi"}
              </>
            )}
          </p>
        </div>
        {!initial && <p className="t-small mt-1">Bepul. Moderator tekshirgach, e’lon saytda chiqadi.</p>}
      </header>

      {/* Qadamlar */}
      <nav aria-label="Qadamlar" className="mt-2 sm:mt-4">
        <ol className="flex gap-1.5">
          {STEPS.map((s, i) => {
            const num = i + 1;
            const state = num === step ? "current" : num < step ? "done" : "todo";
            return (
              <li key={s.short} className="min-w-0 flex-1">
                <button
                  type="button"
                  disabled={num > maxStep || pending}
                  aria-current={state === "current" ? "step" : undefined}
                  aria-label={`${num}-qadam: ${s.short}${state === "done" ? " (bajarilgan)" : ""}`}
                  onClick={() => goTo(num)}
                  className="group flex min-h-11 w-full flex-col justify-center gap-2 rounded-md text-left disabled:cursor-default"
                >
                  <span className={`block h-1.5 w-full rounded-full transition-colors ${state === "todo" ? "bg-line" : "bg-brand"} ${state === "done" ? "opacity-60 group-hover:opacity-100" : ""}`} />
                  <span className={`hidden items-center gap-1 truncate text-[0.8125rem] font-semibold sm:flex ${state === "current" ? "text-brand-700" : state === "done" ? "text-ink-2" : "text-ink-3"}`}>
                    {state === "done" ? <Icon name="check" className="size-3.5" strokeWidth={3} /> : <span className="tnum">{num}.</span>}
                    {s.short}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {initial && !isDraft && initial.status !== "rejected" && (
        <Notice tone="warning" className="mt-3">
          O‘zgartirilgan e’lon qayta tekshiruvga tushadi va tasdiqlanguncha saytda ko‘rinmaydi.
        </Notice>
      )}
      {initial?.status === "rejected" && initial.reject_reason && (
        <Notice tone="danger" title="Rad etish sababi" className="mt-3">
          {initial.reject_reason}
          <span className="mt-1 block">Kamchilikni tuzatib, oxirgi qadamda qayta yuboring.</span>
        </Notice>
      )}

      <form
        ref={formRef}
        noValidate
        className="card card-pad mt-1 sm:mt-4 sm:p-7"
        aria-labelledby="step-title"
        onSubmit={(e) => {
          e.preventDefault();
          primary();
        }}
      >
        <p className="t-overline tnum">
          {step}-qadam / {LAST}
        </p>
        <h2 id="step-title" ref={titleRef} tabIndex={-1} className="t-h2 mt-1">
          {meta.title}
        </h2>
        <p className="t-small mt-1">{meta.text}</p>

        <div className="mt-5 space-y-5">
          {step === 1 && (
            <>
              <Field as="fieldset" label="Nima qilmoqchisiz?" error={errors.deal_type || errors.rent_period}>
                <div className="grid gap-2 sm:grid-cols-3">
                  {DEAL_OPTIONS.map((d) => (
                    <label key={d.key} className="choice relative h-auto justify-start gap-3 p-3 text-left sm:flex-col sm:items-start sm:p-4">
                      <input
                        type="radio"
                        name="deal"
                        className="sr-only"
                        checked={deal === d.key}
                        onChange={() => {
                          setDeal(d.key);
                          if (d.key !== "sale" && category === "yer") setCategory("hovli");
                        }}
                      />
                      <span className={`grid size-11 shrink-0 place-items-center rounded-control ${d.tint}`}>
                        <Icon name={DEAL_ICON[d.key]} className="size-6" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.9375rem] font-bold text-ink">{d.title}</span>
                        <span className="mt-0.5 block text-[0.8125rem] font-normal text-ink-3">{d.text}</span>
                      </span>
                      {deal === d.key && <Icon name="check-circle" className="size-5 shrink-0 text-brand sm:absolute sm:top-3 sm:right-3" />}
                    </label>
                  ))}
                </div>
              </Field>
              <Field as="fieldset" label="Mulk turi" hint={deal !== "sale" ? "Yer uchastkasi faqat sotuvga qo‘yiladi." : undefined} error={errors.category}>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {CATEGORIES.filter((c) => deal === "sale" || c.slug !== "yer").map((c) => (
                    <label key={c.slug} className="choice h-auto flex-col gap-1 px-2 py-4">
                      <input type="radio" name="category" className="sr-only" checked={category === c.slug} onChange={() => setCategory(c.slug)} />
                      <Icon name={CATEGORY_ICON[c.slug]} className="size-7" strokeWidth={1.75} />
                      <span className="mt-1 text-[0.9375rem] font-bold">{c.name}</span>
                      <span className="text-[0.8125rem] font-normal text-ink-3">{CATEGORY_HINT[c.slug]}</span>
                    </label>
                  ))}
                </div>
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Sarlavha" htmlFor="title" hint="Qisqa va aniq: turi, xonalar soni, maydoni." error={errors.title}>
                <Input id="title" maxLength={150} enterKeyHint="next" autoComplete="off" value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="Masalan: 4 xonali hovli, 6 sotix" invalid={!!errors.title} />
              </Field>
              <Field
                label={`Narx${deal === "rent" ? " (oyiga)" : deal === "daily" ? " (kuniga)" : ""}`}
                htmlFor="price"
                hint={priceNum > 0 ? `Saytda shunday ko‘rinadi: ${money(priceNum, f.currency)}${perText}` : "Faqat raqam yozing, nollarni tekshirib oling."}
                error={errors.price || errors.currency}
              >
                <div className="flex gap-2">
                  <Input
                    id="price"
                    className="tnum min-w-0 flex-1"
                    inputMode="numeric"
                    autoComplete="off"
                    enterKeyHint="done"
                    value={f.price ? Number(f.price.replace(/\D/g, "") || 0).toLocaleString("ru-RU") : ""}
                    onChange={(e) => set("price", e.target.value.replace(/\D/g, "").slice(0, 13))}
                    placeholder="450 000 000"
                    invalid={!!errors.price}
                  />
                  <div role="group" aria-label="Valyuta" className="flex shrink-0 gap-1.5">
                    {(["UZS", "USD"] as const).map((c) => (
                      <button key={c} type="button" className="choice min-h-12 min-w-14 px-3 text-[0.9375rem]" aria-pressed={f.currency === c} aria-label={c === "UZS" ? "so‘m" : "AQSH dollari"} onClick={() => set("currency", c)}>
                        {c === "UZS" ? "so‘m" : "$"}
                      </button>
                    ))}
                  </div>
                </div>
              </Field>
              <div>
                <Checkbox checked={f.is_negotiable} onChange={(e) => set("is_negotiable", e.target.checked)}>
                  Kelishiladi <span className="font-normal text-ink-3">(narxni tushirish mumkin)</span>
                </Checkbox>
                <FieldError>{errors.is_negotiable}</FieldError>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {FIELDS[category].map((k) => (
                  <Field key={k} label={LABEL[k]} htmlFor={k} error={errors[k]}>
                    <Input
                      id={k}
                      className="tnum"
                      inputMode={k === "area_m2" || k === "land_area_sotix" ? "decimal" : "numeric"}
                      autoComplete="off"
                      value={f[k]}
                      onChange={(e) => set(k, e.target.value.replace(/[^\d.,]/g, "").slice(0, 8))}
                      invalid={!!errors[k]}
                    />
                  </Field>
                ))}
              </div>
              {category !== "yer" && (
                <Field as="fieldset" label="Ta’mir" optional>
                  <div className="flex flex-wrap gap-2">
                    {RENOVATION.map(([k, t]) => (
                      <button key={k} type="button" className="choice" aria-pressed={attrs.renovation === k} onClick={() => setAttrs((a) => ({ ...a, renovation: a.renovation === k ? "" : k }))}>
                        {t}
                      </button>
                    ))}
                  </div>
                </Field>
              )}
              <Field as="fieldset" label="Qulayliklar" hint="Borlarini belgilang." error={errors.attributes}>
                <div className="flex flex-wrap gap-2">
                  {AMENITIES.filter(([k]) => category !== "yer" || k !== "furnished").map(([k, t]) => (
                    <button key={k} type="button" className="choice" aria-pressed={attrs[k] === true} onClick={() => setAttrs((a) => ({ ...a, [k]: a[k] === true ? false : true }))}>
                      {attrs[k] === true && <Icon name="check" className="size-4" strokeWidth={2.5} />}
                      {t}
                    </button>
                  ))}
                </div>
              </Field>
              <Field label="Tavsif" htmlFor="desc" hint={`Joylashuvi, holati, nimalar bor, hujjatlari. ${f.description.length} / 3000`} error={errors.description}>
                <Textarea id="desc" rows={6} maxLength={3000} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="Masalan: asfalt yo‘l bo‘yida, maktab va bozor yaqin, gaz va suv doimiy…" invalid={!!errors.description} />
              </Field>
            </>
          )}

          {step === 4 && (
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <span className="field-label mb-0" id="photos-label">
                  E’lon rasmlari
                </span>
                <span className="t-caption tnum">
                  {images.length} / {MAX_IMAGES}
                </span>
              </div>
              <ul aria-labelledby="photos-label" className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {images.map((img, i) => (
                  <li key={img.id} className="relative aspect-square overflow-hidden rounded-control bg-sunken">
                    <img src={img.thumb} alt={`Rasm ${i + 1}`} className={`size-full object-cover ${img.busy ? "opacity-40" : ""}`} />
                    {i === 0 && <span className="badge badge-sm absolute bottom-1.5 left-1.5 bg-brand text-white">Muqova</span>}
                    <button type="button" aria-label={`${i + 1}-rasmni o‘chirish`} disabled={img.busy} className="absolute top-0 right-0 grid size-11 place-items-center" onClick={() => removeImage(img.id)}>
                      <span className="grid size-8 place-items-center rounded-full bg-slate-900/75 text-white">{img.busy ? <span className="spinner" /> : <Icon name="trash" className="size-4" />}</span>
                    </button>
                  </li>
                ))}
                {failed.map((x) => (
                  <li key={`f${x.key}`} className="relative grid aspect-square place-items-center rounded-control border border-danger/40 bg-danger-soft/50 text-center text-danger-ink">
                    <button type="button" className="flex size-full flex-col items-center justify-center gap-1 rounded-control px-1 text-[0.8125rem] leading-tight font-semibold" onClick={() => retry(x)} aria-label={`${x.file.name}: yuklanmadi. Qayta urinish`}>
                      <Icon name="alert" className="size-5" />
                      Yuklanmadi
                      <span className="underline underline-offset-2">Qayta urinish</span>
                    </button>
                    <button type="button" aria-label={`${x.file.name}: ro‘yxatdan olib tashlash`} className="absolute top-0 right-0 grid size-9 place-items-center" onClick={() => setFailed((y) => y.filter((z) => z.key !== x.key))}>
                      <Icon name="x" className="size-4" />
                    </button>
                  </li>
                ))}
                {Array.from({ length: uploading }, (_, i) => (
                  <li key={`u${i}`} className="skeleton grid aspect-square place-items-center rounded-control text-ink-3">
                    {i === 0 && <span className="spinner" />}
                  </li>
                ))}
                {images.length + uploading < MAX_IMAGES && (
                  <li className={images.length + uploading + failed.length === 0 ? "col-span-full" : ""}>
                    <label
                      className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-control border-2 border-dashed border-line-strong bg-canvas px-2 text-center text-sm font-semibold text-brand-700 transition-colors hover:border-brand hover:bg-brand-50 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand ${
                        images.length + uploading + failed.length === 0 ? "py-9" : "aspect-square"
                      }`}
                    >
                      <Icon name="camera" className="size-7" strokeWidth={1.75} />
                      {images.length + uploading + failed.length === 0 ? (
                        <>
                          <span className="text-base font-bold">Rasm tanlash</span>
                          <span className="t-caption font-normal">Galereyadan bir nechta rasmni birdan tanlash mumkin</span>
                        </>
                      ) : (
                        "Yana qo‘shish"
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="sr-only"
                        aria-describedby={errors.image ? "image-err" : "photos-hint"}
                        onChange={(e) => {
                          const el = e.target;
                          void addFiles(Array.from(el.files ?? [])).then(() => (el.value = ""));
                        }}
                      />
                    </label>
                  </li>
                )}
              </ul>
              <p className="sr-only" role="status">
                {uploading > 0 ? `${uploading} ta rasm yuklanmoqda` : ""}
              </p>
              <FieldError id="image-err">
                {errors.image || (failed.length > 0 && `${failed.length} ta rasm yuklanmadi: ${failed[0].error}`) || (skipped > 0 && `Ko‘pi bilan ${MAX_IMAGES} ta rasm: ${skipped} tasi qo‘shilmadi.`)}
              </FieldError>
              <ul id="photos-hint" className="t-small mt-4 space-y-1.5">
                {["Kamida 1 ta, ko‘pi bilan 15 ta rasm.", "Birinchi yuklangan rasm muqova bo‘ladi: eng yaxshisini birinchi tanlang.", "Kunduzi, yorug‘da va telefonni yotiq ushlab suratga oling."].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Icon name="check" className="mt-0.5 size-4 text-brand" strokeWidth={2.5} />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 5 && (
            <>
              <Field label="Mahalla" htmlFor="mahalla" error={errors.mahalla}>
                <Select id="mahalla" value={f.mahalla ?? ""} onChange={(e) => set("mahalla", e.target.value ? Number(e.target.value) : null)} invalid={!!errors.mahalla}>
                  <option value="">Tanlang</option>
                  {mahallas.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Manzil (ko‘cha, mo‘ljal)" htmlFor="address" error={errors.address}>
                <Input id="address" maxLength={255} autoComplete="street-address" value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="Masalan: Mustaqillik ko‘chasi, maktab yonida" invalid={!!errors.address} />
              </Field>
              <Field as="fieldset" label="Xaritada belgilang" optional error={errors.lat || errors.lng}>
                <div className="relative isolate h-56 overflow-hidden rounded-card border border-line sm:h-72">
                  <PickMap value={point} onChange={setPoint} />
                </div>
                <p className="field-hint flex items-start gap-1.5" role="status">
                  <Icon name={point ? "check-circle" : "map-pin"} className={`size-4 ${point ? "text-success" : ""}`} />
                  {point ? "Joy belgilandi. Belgini surib aniqlashtirishingiz mumkin." : "Xaritada uy turgan joyni bosing: e’lon xaritada ham ko‘rinadi."}
                </p>
              </Field>

              <div className="divider pt-5">
                <h3 className="t-h3">Aloqa</h3>
                <p className="t-small mt-1">Xaridorlar shu raqamga qo‘ng‘iroq qiladi.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Ismingiz" htmlFor="cname" error={errors.contact_name}>
                  <Input id="cname" maxLength={100} autoComplete="name" value={f.contact_name} onChange={(e) => set("contact_name", e.target.value)} invalid={!!errors.contact_name} />
                </Field>
                <Field label="Telefon" htmlFor="cphone" error={errors.phone}>
                  <Input id="cphone" className="tnum" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={f.phone} onChange={(e) => set("phone", e.target.value)} invalid={!!errors.phone} />
                </Field>
                <Field label="Telegram" htmlFor="ctg" optional error={errors.telegram_username} className="sm:col-span-2">
                  <Input id="ctg" maxLength={64} autoComplete="off" autoCapitalize="none" spellCheck={false} value={f.telegram_username} onChange={(e) => set("telegram_username", e.target.value)} placeholder="@username" invalid={!!errors.telegram_username} />
                </Field>
              </div>
            </>
          )}

          {step === LAST && (
            <>
              <div className="flex gap-3 rounded-card border border-line bg-canvas p-3">
                <div className="relative h-[4.5rem] w-24 shrink-0 overflow-hidden rounded-control bg-sunken sm:h-24 sm:w-32">
                  {images[0] ? (
                    <img src={images[0].thumb} alt="" className="size-full object-cover" />
                  ) : (
                    <span className="grid size-full place-items-center text-ink-3">
                      <Icon name="image" className="size-6" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <DealBadge deal={deal} size="sm" />
                    <span className="t-caption">{categoryName(category)}</span>
                  </div>
                  <p className="price mt-1 text-xl">
                    {priceNum > 0 ? money(priceNum, f.currency) : "Narx kiritilmagan"}
                    {priceNum > 0 && perText && <span className="text-sm font-semibold text-ink-3">{perText}</span>}
                  </p>
                  <p className="t-small line-clamp-2">{f.title || "Sarlavha kiritilmagan"}</p>
                </div>
              </div>

              <dl className="divide-y divide-line border-y border-line">
                <Row title="Turi" onEdit={() => goTo(1)}>
                  {DEAL_OPTIONS.find((d) => d.key === deal)!.title} · {categoryName(category)}
                </Row>
                <Row title="Sarlavha va narx" onEdit={() => goTo(2)}>
                  {f.title || <Missing />}
                  <br />
                  {priceNum > 0 ? `${priceNum.toLocaleString("ru-RU")} ${f.currency === "USD" ? "$" : "so‘m"}${perText}` : <Missing>Narx kiritilmagan</Missing>}
                  {f.is_negotiable && ", kelishiladi"}
                </Row>
                <Row title="Mulk haqida" onEdit={() => goTo(3)}>
                  {FIELDS[category]
                    .filter((k) => f[k].trim())
                    .map((k) => (k === "floor" ? `${f[k]}${UNIT[k]}` : `${f[k]} ${UNIT[k]}`))
                    .join(" · ") || <Missing>O‘lchamlar kiritilmagan</Missing>}
                  {category !== "yer" && typeof attrs.renovation === "string" && attrs.renovation && (
                    <>
                      <br />
                      Ta’mir: {RENOVATION.find(([k]) => k === attrs.renovation)?.[1] ?? attrs.renovation}
                    </>
                  )}
                  {AMENITIES.some(([k]) => attrs[k] === true && (category !== "yer" || k !== "furnished")) && (
                    <>
                      <br />
                      {AMENITIES.filter(([k]) => attrs[k] === true && (category !== "yer" || k !== "furnished"))
                        .map(([, t]) => t)
                        .join(", ")}
                    </>
                  )}
                  <span className="mt-1 line-clamp-3 block text-ink-2">{f.description.trim() || <Missing>Tavsif yozilmagan</Missing>}</span>
                </Row>
                <Row title="Rasmlar" onEdit={() => goTo(4)}>
                  {images.length ? (
                    <span className="mt-1 flex flex-wrap items-center gap-1.5">
                      {images.slice(0, 5).map((img) => (
                        <img key={img.id} src={img.thumb} alt="" className="size-11 rounded-chip object-cover" />
                      ))}
                      <span className="t-caption ml-1 tnum">{images.length} ta rasm</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 font-semibold text-danger-ink">
                      <Icon name="alert" className="size-4" />
                      Rasm yo‘q. Kamida bitta rasm qo‘shing.
                    </span>
                  )}
                </Row>
                <Row title="Manzil" onEdit={() => goTo(5)}>
                  {[mahallaName, f.address.trim()].filter(Boolean).join(", ") || <Missing>Manzil kiritilmagan</Missing>}
                  <br />
                  <span className="text-ink-2">{point ? "Xaritada belgilangan" : "Xaritada belgilanmagan"}</span>
                </Row>
                <Row title="Aloqa" onEdit={() => goTo(5)}>
                  {[f.contact_name.trim(), f.phone.trim()].filter(Boolean).join(" · ") || <Missing />}
                  {f.telegram_username.trim() && (
                    <>
                      <br />
                      Telegram: @{f.telegram_username.trim().replace(/^@/, "")}
                    </>
                  )}
                </Row>
              </dl>

              {willSubmit ? (
                <Notice tone="info" icon="shield" title="Yuborgach nima bo‘ladi?">
                  E’lonni moderator tekshiradi: odatda bu ko‘p vaqt olmaydi. Tasdiqlansa, e’lon saytda chiqadi; kamchilik bo‘lsa, sababi yoziladi. Natija Telegram’da keladi va “Mening e’lonlarim”da ko‘rinadi.
                </Notice>
              ) : (
                <Notice tone="warning">Saqlaganingizdan so‘ng e’lon qayta tekshiruvga tushadi va tasdiqlanguncha saytda ko‘rinmaydi.</Notice>
              )}
            </>
          )}

          {formError && <Notice tone="danger">{formError}</Notice>}
        </div>

        <div className="mt-7 hidden gap-2 md:flex">{buttons(false)}</div>
        <div className="action-bar-stacked pb-5">
          <div className="mx-auto flex max-w-2xl gap-2">{buttons(true)}</div>
        </div>
      </form>
    </div>
  );
}

function Missing({ children = "Kiritilmagan" }: { children?: ReactNode }) {
  return <span className="text-ink-3">{children}</span>;
}

/** Yakuniy ko‘rikdagi bitta bo‘lim: nom, qiymat va "O‘zgartirish" */
function Row({ title, onEdit, children }: { title: string; onEdit: () => void; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <div className="min-w-0 flex-1">
        <dt className="t-caption font-semibold">{title}</dt>
        <dd className="mt-0.5 text-[0.9375rem] leading-relaxed break-words">{children}</dd>
      </div>
      <button type="button" className="btn btn-ghost btn-sm -mr-2 shrink-0" onClick={onEdit} aria-label={`${title}: o‘zgartirish`}>
        <Icon name="pencil" className="size-4" />
        O‘zgartirish
      </button>
    </div>
  );
}
