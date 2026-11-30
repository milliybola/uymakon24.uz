import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginPanel } from "@/components/account/LoginPanel";
import { MyListings } from "@/components/account/MyListings";
import { Skeleton } from "@/components/ui";
import { getMe, getMyListings } from "@/lib/session";

export const metadata: Metadata = { title: "Mening e’lonlarim", robots: { index: false } };

export default function MyListingsPage({ searchParams }: PageProps<"/mening-elonlarim">) {
  return (
    <div className="container-page py-6 sm:py-10">
      <Suspense fallback={<ListSkeleton />}>
        <Content searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Content({ searchParams }: { searchParams: PageProps<"/mening-elonlarim">["searchParams"] }) {
  const [me, items, sp] = await Promise.all([getMe(), getMyListings(), searchParams]);
  if (!me || !items) return <LoginPanel title="E’lonlaringizni ko‘rish uchun kiring" text="Telegram orqali kiring: e’lonlaringiz, ularning holati va statistikasi shu yerda." />;
  return <MyListings items={items} name={`${me.name} · ${me.phone}`} justSubmitted={sp.yuborildi === "1"} />;
}

/** Ro‘yxat yuklanguncha: sarlavha, statistika va kartochkalar o‘rni */
function ListSkeleton() {
  return (
    <div className="mx-auto max-w-3xl" aria-hidden="true">
      <Skeleton className="h-8 w-60" />
      <Skeleton className="mt-6 h-20 w-full rounded-card" />
      <div className="mt-4 space-y-3">
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
        <Skeleton className="h-40 w-full rounded-card" />
      </div>
    </div>
  );
}
