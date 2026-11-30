import type { Metadata } from "next";
import { Suspense } from "react";

import { BuyerCard, BuyerCardSkeleton } from "@/components/Sections";
import { ButtonLink, EmptyState, Icon, PageHeader } from "@/components/ui";
import { getBuyers } from "@/lib/api";
import { requestTime } from "@/lib/now";
import { connection } from "next/server";

export const metadata: Metadata = {
  title: "Xaridorlar izlayapti",
  description: "G‘allaorolda kim qanday uy, yer yoki do‘kon izlayapti: byudjet va talablar. Mulkingiz mos kelsa, e’lon bering.",
  alternates: { canonical: "/xaridorlar" },
};

export default function BuyersPage() {
  return (
    <div className="container-page py-6 sm:py-10">
      <PageHeader
        title="Xaridorlar izlayapti"
        lead="Bu yerda uy, yer yoki do‘kon izlayotganlarning so‘rovlari. Mulkingiz mos kelsa, e’lon bering: biz xaridorni siz bilan bog‘laymiz."
        actions={
          <ButtonLink href="/ariza" variant="secondary" icon="plus">
            Men ham izlayapman
          </ButtonLink>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        <Suspense fallback={Array.from({ length: 6 }, (_, i) => <BuyerCardSkeleton key={i} />)}>
          <Buyers />
        </Suspense>
      </div>

      <section className="section card card-pad flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5 sm:p-6" aria-labelledby="match-title">
        <span className="grid size-12 shrink-0 place-items-center rounded-control bg-brand-50 text-brand">
          <Icon name="home" className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="match-title" className="t-h3">
            Mulkingiz shu so‘rovlardan biriga mos keladimi?
          </h2>
          <p className="t-small mt-1">E’lon berish bepul. Moderator tekshiruvidan so‘ng e’loningiz saytda chiqadi va xaridorlar sizga o‘zlari qo‘ng‘iroq qiladi.</p>
        </div>
        <ButtonLink href="/elon-berish" size="lg" icon="plus" className="w-full sm:w-auto">
          Mulkim mos keladi: e’lon berish
        </ButtonLink>
      </section>
    </div>
  );
}

async function Buyers() {
  await connection();
  const [buyers, now] = [await getBuyers(), await requestTime()];
  if (!buyers.length) {
    return (
      <EmptyState
        icon="users"
        title="Hozircha so‘rovlar yo‘q"
        text="Birinchi bo‘lib nima izlayotganingizni yozing: mos e’lon chiqsa, xabar beramiz."
        action={
          <ButtonLink href="/ariza" icon="document">
            Ariza qoldirish
          </ButtonLink>
        }
      />
    );
  }
  return buyers.map((b) => <BuyerCard key={b.id} b={b} now={now} />);
}
