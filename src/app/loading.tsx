import { Skeleton } from "@/components/ui";

/** Sahifa yuklanguncha: sarlavha va kontent o‘rni (spinner emas, skeleton) */
export default function Loading() {
  return (
    <div className="container-page py-6 sm:py-10" role="status" aria-label="Yuklanmoqda">
      <Skeleton className="h-8 w-56 max-w-full sm:h-10 sm:w-72" />
      <Skeleton className="mt-3 h-5 w-80 max-w-full" />
      <div className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-3">
        <Skeleton className="h-40 rounded-card" />
        <Skeleton className="h-40 rounded-card" />
        <Skeleton className="hidden h-40 rounded-card md:block" />
      </div>
    </div>
  );
}
