import type { Metadata } from "next";
import { Suspense } from "react";

import { MapView } from "@/components/map/MapView";
import { getMapListings } from "@/lib/api";
import { parseQuery } from "@/lib/query";

export const metadata: Metadata = {
  title: "Xaritada e’lonlar",
  description: "G‘allaorol bo‘yicha uy, yer va do‘kon e’lonlari xaritada: narxlar, joylashuv va yaqiningizdagi e’lonlar.",
  alternates: { canonical: "/xarita" },
};

export default function MapPage({ searchParams }: PageProps<"/xarita">) {
  return (
    <Suspense fallback={<MapSkeleton />}>
      <MapContent searchParams={searchParams} />
    </Suspense>
  );
}

async function MapContent({ searchParams }: { searchParams: PageProps<"/xarita">["searchParams"] }) {
  const { deal } = parseQuery(await searchParams);
  const items = await getMapListings(deal);
  return <MapView items={items} deal={deal} />;
}

/** MapView bilan bir xil balandlik: sarlavha va pastki menyu orasidagi butun joy */
const MAP_HEIGHT = "h-[calc(100dvh-var(--header-h)-var(--tabbar-h)-var(--safe-b))]";

/** Yakuniy joylashuvni takrorlaydi: kompyuterda chapda ro‘yxat, o‘ngda xarita */
function MapSkeleton() {
  return (
    <div className={`grid md:grid-cols-[380px_minmax(0,1fr)] ${MAP_HEIGHT}`} aria-hidden="true">
      <div className="hidden border-r border-line bg-surface md:block">
        <div className="space-y-2 border-b border-line px-4 py-3.5">
          <div className="skeleton h-5 w-40" />
          <div className="skeleton h-3.5 w-56" />
        </div>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex gap-3 border-b border-line px-4 py-3">
            <div className="skeleton h-[4.5rem] w-24 shrink-0 rounded-control" />
            <div className="flex-1 space-y-2 py-1">
              <div className="skeleton h-4 w-1/2" />
              <div className="skeleton h-3.5 w-3/4" />
              <div className="skeleton h-3 w-2/5" />
            </div>
          </div>
        ))}
      </div>
      <div className="animate-pulse bg-sunken" />
    </div>
  );
}
