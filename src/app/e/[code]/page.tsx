import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { FavoriteButton } from "@/components/FavoriteButton";
import { ContactButtons, OpenInApp, ReportBox, SaveButton, ShareButton, ViewTracker } from "@/components/listing/Actions";
import { Gallery } from "@/components/listing/Gallery";
import { GRID, ListingCard, listingFacts } from "@/components/ListingCard";
import { LeafletMap } from "@/components/map";
import {
  Badge,
  Breadcrumbs,
  ButtonLink,
  CardSection,
  CATEGORY_ICON,
  closedKind,
  DealBadge,
  Icon,
  type IconName,
  ListingBadge,
  type ListingBadgeKind,
  Notice,
  SectionHeader,
  Skeleton,
} from "@/components/ui";
import { getListing, getSimilar } from "@/lib/api";
import { ago, attributeRows, categoryName, dealName, dealOf, money, period, priceText } from "@/lib/format";
import { requestTime } from "@/lib/now";
import { site } from "@/lib/site";
import type { ListingDetail } from "@/lib/types";

type Props = PageProps<"/e/[code]">;

const parseCode = (s: string) => (/^\d{1,9}$/.test(s) ? Number(s) : null);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const code = parseCode((await params).code);
  const l = code ? await getListing(code) : null;
  if (!l) return { title: "E’lon topilmadi" };
  const title = `${l.title} — ${priceText(l)}`;
  const description = `${dealName(dealOf(l))} · ${categoryName(l.category)} · ${l.mahalla ?? site.region}. ${l.description.slice(0, 140)}`;
  return {
    title,
    description,
    alternates: { canonical: `/e/${l.code}` },
    openGraph: { title, description, url: `/e/${l.code}`, images: l.images[0] ? [l.images[0].large] : undefined },
  };
}

export default function ListingPage({ params }: Props) {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <Detail params={params} />
    </Suspense>
  );
}

/** Yopilgan e’lon uchun tushuntirish matni */
const CLOSED_TEXT: Record<ListingBadgeKind, string> = {
  sold: "Bu mulk sotilgan",
  rented: "Bu mulk ijaraga berilgan",
  inactive: "Bu e’lon hozir faol emas",
  top: "",
  vip: "",
  new: "",
  drop: "",
};

/** Asosiy ko‘rsatkich nomlari (`listingFacts` ikonkasi bo‘yicha) */
const FACT_LABEL: Partial<Record<IconName, string>> = { bed: "Xonalar", area: "Maydoni", land: "Yer maydoni" };

/** Ko‘rsatkichlar soniga qarab ustunlar: bo‘sh katak qolmaydi */
const FACT_COLS = ["", "grid-cols-1", "grid-cols-2", "grid-cols-3", "grid-cols-2 sm:grid-cols-4"];

const CIRCLE = "grid size-11 place-items-center rounded-full bg-white/95 text-ink shadow-[0_1px_4px_rgb(15_23_42/0.25)]";

async function Detail({ params }: { params: Props["params"] }) {
  const code = parseCode((await params).code);
  const l = code ? await getListing(code) : null;
  if (!l) notFound();
  const now = await requestTime();
  const similar = await getSimilar(l.code).catch(() => []);
  const deal = dealOf(l);
  const closed = closedKind(l.status);
  const dropped = l.old_price != null && l.old_price > l.price;
  const per = period(l);
  const approx = l.currency === "USD" && l.price_uzs > 0 ? `≈ ${money(l.price_uzs, "UZS")}` : "";
  const lat = Number(l.lat);
  const lng = Number(l.lng);
  const hasMap = l.lat != null && l.lng != null && Number.isFinite(lat) && Number.isFinite(lng);
  const hasContact = !!(l.phone || l.telegram_username);
  const listHref = `/?${deal === "sale" ? "" : `deal=${deal}&`}cat=${l.category}`;
  const place = [l.district, l.mahalla, l.address].filter(Boolean).join(", ");

  // jadval: mulk haqidagi ma’lumotlar; "Qulayliklar" alohida ro‘yxat bo‘lib chiqadi
  const attrs = attributeRows(l.attributes);
  const amenities = attrs.find(([k]) => k === "Qulayliklar")?.[1].split(", ") ?? [];
  const rows: [string, string][] = [
    ["Mulk turi", categoryName(l.category)],
    ["Bitim turi", dealName(deal)],
    ...attrs.filter(([k]) => k !== "Qulayliklar"),
    ["E’lon raqami", `#${l.code}`],
  ];

  const facts: { icon: IconName; label: string; value: string }[] = listingFacts(l).map((f) => ({
    icon: f.icon,
    label: FACT_LABEL[f.icon] ?? f.unit,
    value: f.icon === "bed" ? f.value : `${f.value} ${f.unit}`,
  }));
  if (l.floor != null) facts.push({ icon: "layers", label: "Qavat", value: l.total_floors ? `${l.floor} / ${l.total_floors}` : String(l.floor) });

  const price = (size: string) => (
    <p className={`${size} flex flex-wrap items-baseline gap-x-1.5 text-ink`}>
      <span>{money(l.price, l.currency)}</span>
      {per && <span className="text-[0.6em] font-semibold tracking-normal text-ink-3">{per}</span>}
    </p>
  );

  return (
    <>
      <div className={`container-page md:pb-4 ${hasContact ? "pb-24" : "pb-4"}`}>
        <Breadcrumbs
          className="hidden py-4 md:block"
          items={[
            { label: "Bosh sahifa", href: "/" },
            { label: dealName(deal), href: deal === "sale" ? "/" : `/?deal=${deal}` },
            { label: categoryName(l.category), href: listHref },
            { label: `#${l.code}` },
          ]}
        />

        <Gallery images={l.images} title={l.title} seed={l.code} muted={!!closed}>
          {closed && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <ListingBadge kind={closed} className="h-9 px-4 !text-base shadow-overlay" />
            </div>
          )}
          <Link href={listHref} aria-label={`Orqaga: ${dealName(deal)}, ${categoryName(l.category)} e’lonlari`} className={`${CIRCLE} absolute top-3 left-3 md:hidden`}>
            <Icon name="arrow-left" />
          </Link>
          <div className="absolute top-3 right-3 flex gap-2">
            <ShareButton code={l.code} url={`/e/${l.code}`} title={l.title} className={CIRCLE} />
            <FavoriteButton code={l.code} className="size-11" />
          </div>
        </Gallery>

        <div className="mt-4 grid gap-x-6 gap-y-4 md:mt-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-4">
            {closed && (
              <Notice tone="warning" title={CLOSED_TEXT[closed]}>
                E’lon tez orada saytdan olinadi.{" "}
                {similar.length > 0 ? (
                  <a href="#oxshash" className="font-bold underline underline-offset-4">
                    O‘xshash e’lonlarni ko‘ring
                  </a>
                ) : (
                  <Link href={listHref} className="font-bold underline underline-offset-4">
                    Boshqa e’lonlarni ko‘ring
                  </Link>
                )}
              </Notice>
            )}

            <header>
              <div className="flex flex-wrap items-center gap-1.5">
                <DealBadge deal={deal} withIcon />
                <Badge icon={CATEGORY_ICON[l.category]}>{categoryName(l.category)}</Badge>
                {l.is_featured && <ListingBadge kind="top" />}
                {closed && <ListingBadge kind={closed} />}
              </div>

              <div className="mt-3">{price("price-lg")}</div>
              {(dropped || approx || l.is_negotiable) && (
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[0.9375rem] text-ink-2 tabular-nums">
                  {dropped && (
                    <>
                      <s>
                        <span className="sr-only">Eski narx: </span>
                        {money(l.old_price!, l.currency)}
                      </s>
                      <ListingBadge kind="drop" />
                    </>
                  )}
                  {approx && <span>{approx}</span>}
                  {l.is_negotiable && <Badge tone="brand">Kelishiladi</Badge>}
                </div>
              )}

              <h1 className="mt-3 text-xl leading-snug font-bold tracking-tight sm:text-2xl">{l.title}</h1>
              {place && (
                <p className="mt-1.5 flex items-start gap-1.5 text-[0.9375rem] text-ink-2">
                  <Icon name="map-pin" className="mt-0.5 size-[1.125rem] text-ink-3" />
                  {place}
                </p>
              )}
              <ul className="t-caption mt-3 flex flex-wrap gap-x-4 gap-y-1 tabular-nums">
                <li className="flex items-center gap-1.5">
                  <Icon name="clock" className="size-4" />
                  {ago(l.published_at, now)}
                </li>
                <li className="flex items-center gap-1.5">
                  <Icon name="eye" className="size-4" />
                  {l.views_count} marta ko‘rildi
                </li>
                <li className="flex items-center gap-1.5">
                  <Icon name="document" className="size-4" />
                  E’lon #{l.code}
                </li>
              </ul>
            </header>

            {facts.length > 0 && (
              <dl className={`card grid gap-px overflow-hidden bg-line ${FACT_COLS[facts.length]}`}>
                {facts.map((f) => (
                  <div key={f.icon} className={`flex bg-surface p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-4 ${facts.length < 3 ? "items-center gap-3" : "flex-col gap-2"}`}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-control bg-brand-50 text-brand">
                      <Icon name={f.icon} />
                    </span>
                    <div className="flex min-w-0 flex-col-reverse">
                      <dt className="t-caption">{f.label}</dt>
                      <dd className="text-[1.0625rem] leading-tight font-bold whitespace-nowrap tabular-nums sm:text-lg">{f.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}

            {l.description && (
              <CardSection title="Tavsif">
                <p className="leading-relaxed whitespace-pre-line text-ink-2">{l.description}</p>
              </CardSection>
            )}

            <CardSection title="Ma’lumotlar">
              <dl className="grid gap-x-8 sm:grid-cols-2">
                {rows.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5 text-[0.9375rem]">
                    <dt className="text-ink-2">{k}</dt>
                    <dd className="text-right font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              {amenities.length > 0 && (
                <>
                  <h3 className="t-overline mt-5">Qulayliklar</h3>
                  <ul className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                    {amenities.map((a) => (
                      <li key={a} className="flex items-center gap-2 text-[0.9375rem] font-medium">
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-success-soft text-success-ink">
                          <Icon name="check" className="size-3.5" strokeWidth={3} />
                        </span>
                        {a}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </CardSection>

            <CardSection title="Joylashuv">
              <p className="flex items-start gap-2 text-ink-2">
                <Icon name="map-pin" className="mt-0.5 size-5 text-brand" />
                {place || site.region}
              </p>
              {hasMap ? (
                <>
                  <div className="relative isolate mt-3 h-56 overflow-hidden rounded-control border border-line sm:h-72">
                    <LeafletMap pins={[{ id: l.code, lat, lng, label: "" }]} activeId={l.code} zoom={15} interactive={false} />
                  </div>
                  <ButtonLink
                    href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`}
                    variant="secondary"
                    icon="locate"
                    iconRight="external"
                    className="mt-3 max-sm:w-full"
                  >
                    Yo‘nalishni ochish
                  </ButtonLink>
                </>
              ) : (
                <p className="t-caption mt-2">Aniq joyi xaritada belgilanmagan. Manzilni e’lon egasidan so‘rang.</p>
              )}
            </CardSection>

            <ReportBox code={l.code} />
          </div>

          <aside className="space-y-4 md:sticky md:top-[calc(var(--header-h)+1rem)] md:self-start" aria-label="Aloqa">
            <div className="card card-pad space-y-4">
              <div className="hidden md:block">
                {price("price text-[1.75rem] leading-tight")}
                <p className="t-caption mt-1">
                  {dealName(deal)} · {categoryName(l.category)}
                  {l.is_negotiable && " · Kelishiladi"}
                </p>
              </div>
              <div className="divider hidden md:block" />

              <div className="flex items-center gap-3">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-100 text-lg font-extrabold text-brand-700" aria-hidden="true">
                  {(l.contact_name || "U").slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{l.contact_name || site.name}</p>
                  <p className="t-caption">E’lon beruvchi</p>
                </div>
              </div>

              {closed && (
                <p className="t-small flex items-start gap-2">
                  <Icon name="info" className="mt-0.5 size-4 text-ink-3" />
                  {CLOSED_TEXT[closed]}. Savolingiz bo‘lsa, e’lon beruvchi bilan bog‘lanishingiz mumkin.
                </p>
              )}
              {hasContact && (
                <div className="hidden md:block">
                  <ContactButtons code={l.code} phone={l.phone} telegram={l.telegram_username} closed={!!closed} />
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <ShareButton code={l.code} url={`/e/${l.code}`} title={l.title} className="btn btn-secondary px-2">
                  Ulashish
                </ShareButton>
                <SaveButton code={l.code} className="btn btn-secondary px-2" />
              </div>
              <OpenInApp code={l.code} />
            </div>

            <Notice tone="info" icon="shield" title="Xavfsizlik">
              Pul o‘tkazishdan oldin mulkni o‘z ko‘zingiz bilan ko‘ring va hujjatlarini tekshiring.
            </Notice>
          </aside>
        </div>

        {similar.length > 0 && (
          <section id="oxshash" className="section" aria-label="O‘xshash e’lonlar">
            <SectionHeader title="O‘xshash e’lonlar" href={listHref} linkLabel={`Barcha ${categoryName(l.category).toLowerCase()} e’lonlari`} />
            <div className={GRID}>
              {similar.map((s) => (
                <ListingCard key={s.code} l={s} now={now} showDeal />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* telefon: pastda doim turadigan aloqa paneli */}
      {hasContact && (
        <div className="action-bar">
          {closed && (
            <p className="mb-2 flex items-center gap-1.5 text-[0.8125rem] font-semibold text-warning-ink">
              <Icon name="info" className="size-4" />
              {CLOSED_TEXT[closed]}
            </p>
          )}
          <ContactButtons code={l.code} phone={l.phone} telegram={l.telegram_username} compact closed={!!closed} />
        </div>
      )}
      <JsonLd l={l} />
      <ViewTracker code={l.code} />
    </>
  );
}

function JsonLd({ l }: { l: ListingDetail }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Offer",
    name: l.title,
    url: `${site.url}/e/${l.code}`,
    price: l.price,
    priceCurrency: l.currency,
    availability: l.status === "active" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
    image: l.images.map((i) => i.large),
    areaServed: site.region,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/** Yakuniy sahifa joylashuvini takrorlaydi: galereya → sarlavha bloki → o‘ngda aloqa kartochkasi */
function DetailSkeleton() {
  return (
    <div className="container-page pb-24 md:pb-4" aria-hidden="true">
      <div className="hidden py-4 md:block">
        <Skeleton className="h-4 w-64" />
      </div>
      <div className="-mx-4 aspect-[4/3] animate-pulse bg-sunken sm:mx-0 sm:rounded-card md:aspect-auto md:h-[420px] lg:h-[480px]" />
      <div className="mt-4 grid gap-x-6 gap-y-4 md:mt-6 md:grid-cols-[minmax(0,1fr)_340px] lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4">
          <div>
            <Skeleton className="h-6 w-32" />
            <Skeleton className="mt-3 h-9 w-56" />
            <Skeleton className="mt-4 h-6 w-3/4" />
            <Skeleton className="mt-2 h-4 w-1/2" />
          </div>
          <div className="card h-24 animate-pulse" />
          <div className="card card-pad space-y-2.5">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        </div>
        <div className="card card-pad hidden space-y-4 md:block">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-12 w-full rounded-control" />
          <Skeleton className="h-12 w-full rounded-control" />
        </div>
      </div>
    </div>
  );
}
