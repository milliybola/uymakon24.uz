import { Suspense } from "react";

import { CardSkeleton, GRID, ListingCard } from "@/components/ListingCard";
import { LoadMore } from "@/components/LoadMore";
import { HeroShell, SearchPanel, SortSelect } from "@/components/SearchPanel";
import { ActiveFilters, BuyerCard, QuickLinks, SellCta, VipCarousel } from "@/components/Sections";
import { ButtonLink, EmptyState, SectionHeader } from "@/components/ui";
import { getBuyers, getFeatured, getListings, getTotal } from "@/lib/api";
import { categoryName } from "@/lib/format";
import { requestTime } from "@/lib/now";
import { parseQuery, toHref } from "@/lib/query";
import { site } from "@/lib/site";
import type { Deal } from "@/lib/types";

const DEAL_TITLE: Record<Deal, string> = { sale: "Sotuvdagi e’lonlar", rent: "Ijaradagi e’lonlar", daily: "Kunlik ijara e’lonlari" };
const DEAL_SHORT: Record<Deal, string> = { sale: "sotuv", rent: "ijara", daily: "kunlik ijara" };

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const sp = await searchParams;
  const query = parseQuery(sp);
  const now = await requestTime();
  const filtered = !!(query.category || query.q || query.rooms || query.price_min || query.price_max);
  const [page, featured, total, buyers] = await Promise.all([
    getListings({ ...query, page: 1 }),
    filtered ? Promise.resolve([]) : getFeatured(query.deal),
    getTotal(),
    getBuyers(),
  ]);
  const params = Object.fromEntries(new URL(toHref(query), site.url).searchParams);
  const title = query.category ? `${categoryName(query.category)}: ${DEAL_SHORT[query.deal]}` : DEAL_TITLE[query.deal];

  return (
    <>
      <SearchPanel query={query} />
      <div className="container-page pb-2">
        {!filtered && <QuickLinks />}
        <VipCarousel items={featured} />

        <section className={filtered ? "mt-6 sm:mt-8" : "section"} aria-labelledby="natijalar">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h2 id="natijalar" className="t-h2">
                {title}
              </h2>
              <p className="t-small tnum mt-1" role="status">
                Topildi: <b className="font-bold text-ink">{page.count.toLocaleString("ru-RU")}</b>
                <span className="hidden sm:inline"> · jami {total.toLocaleString("ru-RU")} e’lon</span>
              </p>
            </div>
            <SortSelect query={query} />
          </div>

          <ActiveFilters query={query} />

          <div className={GRID}>
            {page.results.length ? (
              page.results.map((l, i) => <ListingCard key={l.code} l={l} now={now} eager={i < 4} />)
            ) : (
              <EmptyState
                title="Hech narsa topilmadi"
                text="Filtrlarni o‘zgartirib ko‘ring yoki ariza qoldiring: mos e’lon chiqsa, sizga xabar beramiz."
                action={
                  <>
                    <ButtonLink href="/ariza" icon="document">
                      Ariza qoldirish
                    </ButtonLink>
                    {filtered && (
                      <ButtonLink href={toHref({ deal: query.deal })} scroll={false} variant="secondary">
                        Filtrlarni tozalash
                      </ButtonLink>
                    )}
                  </>
                }
              />
            )}
            {page.next && <LoadMore key={toHref(query)} params={params} now={now} shown={page.results.length} total={page.count} />}
          </div>
        </section>

        {buyers.length > 0 && !filtered && (
          <section className="section">
            <SectionHeader title="Xaridorlar izlayapti" icon="users" href="/xaridorlar" subtitle="Mulkingiz mos kelsa, e’lon bering" />
            <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
              {buyers.slice(0, 3).map((b) => (
                <BuyerCard key={b.id} b={b} now={now} />
              ))}
            </div>
          </section>
        )}

        <SellCta />
      </div>
    </>
  );
}

/** Yakuniy sahifa bilan bir xil o‘lchamlar: yuklanganda hech narsa siljimaydi. */
function HomeSkeleton() {
  return (
    <div aria-busy="true">
      <HeroShell>
        <div className="grid gap-3 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-x-5" aria-hidden="true">
          <div className="skeleton h-13 w-full rounded-[0.875rem] lg:col-start-1 lg:row-start-1 lg:w-80" />
          <div className="skeleton h-12 rounded-control lg:col-span-2 lg:row-start-2" />
          <div className="flex gap-2 overflow-hidden lg:col-start-2 lg:row-start-1 lg:justify-end">
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="skeleton h-11 w-24 shrink-0 rounded-full" />
            ))}
          </div>
          <div className="hidden border-t border-line pt-3 lg:col-span-2 lg:block">
            <div className="skeleton h-11 w-2/3 rounded-control" />
          </div>
        </div>
      </HeroShell>
      <div className="container-page" aria-hidden="true">
        <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-6 sm:gap-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="skeleton h-[5.25rem] rounded-card md:h-[4.875rem]" />
          ))}
        </div>
        <div className="section">
          <div className="skeleton mb-2 h-7 w-56" />
          <div className="skeleton mb-4 h-5 w-32" />
          <div className={GRID}>
            {Array.from({ length: 8 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
