import type { Metadata } from "next";
import { Suspense } from "react";

import { ListingForm } from "@/components/account/ListingForm";
import { LoginPanel } from "@/components/account/LoginPanel";
import { Skeleton } from "@/components/ui";
import { getMahallas, getMe } from "@/lib/session";

export const metadata: Metadata = {
  title: "E’lon berish",
  description: "G‘allaorolda uy, yer yoki do‘koningizni bepul e’lon qiling: Telegram orqali kiring, moderator tekshiruvidan so‘ng saytda chiqadi.",
  alternates: { canonical: "/elon-berish" },
};

export default function NewListingPage() {
  return (
    <div className="container-page py-6 sm:py-10">
      <Suspense fallback={<FormSkeleton />}>
        <Content />
      </Suspense>
    </div>
  );
}

async function Content() {
  const me = await getMe();
  if (!me) return <LoginPanel />;
  return <ListingForm mahallas={await getMahallas()} phone={me.phone} />;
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
