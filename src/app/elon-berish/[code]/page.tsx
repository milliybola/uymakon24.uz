import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ListingForm } from "@/components/account/ListingForm";
import { LoginPanel } from "@/components/account/LoginPanel";
import { Skeleton } from "@/components/ui";
import { getMahallas, getMe, getMyListing } from "@/lib/session";

export const metadata: Metadata = { title: "E’lonni tahrirlash", robots: { index: false } };

export default function EditListingPage({ params }: PageProps<"/elon-berish/[code]">) {
  return (
    <div className="container-page py-6 sm:py-10">
      <Suspense fallback={<FormSkeleton />}>
        <Content params={params} />
      </Suspense>
    </div>
  );
}

async function Content({ params }: { params: PageProps<"/elon-berish/[code]">["params"] }) {
  const { code } = await params;
  if (!/^\d{1,9}$/.test(code)) notFound();
  const [me, item] = await Promise.all([getMe(), getMyListing(Number(code))]);
  if (!me || item === "auth") return <LoginPanel />;
  if (!item) notFound();
  if (item.status === "sold" || item.status === "rented") notFound();
  return <ListingForm initial={item} mahallas={await getMahallas()} phone={me.phone} />;
}

/** Forma yuklanguncha: sarlavha, qadamlar va kartochka o‘rni */
function FormSkeleton() {
  return (
    <div className="mx-auto max-w-2xl" aria-hidden="true">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-6 h-1.5 w-full" />
      <Skeleton className="mt-6 h-96 w-full rounded-card" />
    </div>
  );
}
