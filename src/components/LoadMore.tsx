"use client";

import { useState, useTransition } from "react";

import { loadMore } from "@/app/listing-actions";
import { Button, Icon } from "@/components/ui";
import type { ListingCard as L } from "@/lib/types";

import { CardSkeleton, ListingCard } from "./ListingCard";

type Props = {
  params: Record<string, string>;
  now: number;
  /** birinchi sahifada ko‘rsatilganlar soni va jami natijalar: "20 / 34" ko‘rsatkichi uchun */
  shown?: number;
  total?: number;
};

export function LoadMore({ params, now, shown = 0, total = 0 }: Props) {
  const [items, setItems] = useState<L[]>([]);
  const [page, setPage] = useState(2);
  const [done, setDone] = useState(false);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();
  const seen = shown + items.length;

  return (
    <>
      {items.map((l) => (
        <ListingCard key={l.code} l={l} now={now} />
      ))}
      {pending && Array.from({ length: 4 }, (_, i) => <CardSkeleton key={i} />)}
      {!done && (
        <div className="col-span-full mt-3 flex flex-col items-center gap-3 sm:mt-4">
          {error && (
            <p role="alert" className="field-error mt-0">
              <Icon name="alert" className="mt-px size-4" />
              Yuklab bo‘lmadi. Qayta urinib ko‘ring.
            </p>
          )}
          {total > 0 && (
            <div className="w-full max-w-60 text-center">
              <p className="t-caption tnum">
                {seen} / {total} ta e’lon ko‘rsatildi
              </p>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(100, (seen / total) * 100)}%` }} />
              </div>
            </div>
          )}
          <Button
            variant="secondary"
            size="lg"
            loading={pending}
            className="w-full sm:w-auto sm:min-w-60"
            onClick={() =>
              start(async () => {
                try {
                  const r = await loadMore(params, page);
                  setItems((x) => [...x, ...r.results]);
                  setPage((p) => p + 1);
                  setDone(!r.hasMore);
                  setError(false);
                } catch {
                  setError(true);
                }
              })
            }
          >
            {pending ? "Yuklanmoqda…" : "Yana ko‘rsatish"}
          </Button>
        </div>
      )}
    </>
  );
}
