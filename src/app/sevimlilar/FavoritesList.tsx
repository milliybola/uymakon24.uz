"use client";

import { useEffect, useState } from "react";

import { favoritesByCodes } from "@/app/listing-actions";
import { CardSkeleton, GRID, ListingCard } from "@/components/ListingCard";
import { ButtonLink, EmptyState } from "@/components/ui";
import { useFavorites } from "@/lib/favorites";
import type { ListingCard as L } from "@/lib/types";

export function FavoritesList() {
  const codes = useFavorites();
  const [data, setData] = useState<{ items: L[]; now: number; empty: boolean } | null>(null);
  const key = codes.join(",");

  useEffect(() => {
    let alive = true;
    favoritesByCodes(key ? key.split(",").map(Number) : [])
      .then((r) => alive && setData({ items: r, now: Date.now(), empty: !key }))
      .catch(() => alive && setData({ items: [], now: Date.now(), empty: !key }));
    return () => {
      alive = false;
    };
  }, [key]);

  // sevimlidan olib tashlangani darhol yo‘qoladi
  const shown = data?.items.filter((l) => codes.includes(l.code)) ?? null;
  // brauzerdagi ro‘yxat o‘qilgach, e’lonlar kelguncha bo‘sh holat emas, skelet ko‘rinadi
  const loading = shown === null || (data!.empty && codes.length > 0);

  return (
    <>
      <p className="t-small tnum mb-4 min-h-5" role="status">
        {loading ? <span className="sr-only">Yuklanmoqda…</span> : shown.length > 0 ? <>Saqlangan: <b className="font-bold text-ink">{shown.length}</b> ta e’lon</> : null}
      </p>
      <div className={GRID}>
        {loading ? (
          Array.from({ length: Math.min(Math.max(codes.length, 4), 8) }, (_, i) => <CardSkeleton key={i} />)
        ) : shown.length ? (
          shown.map((l, i) => <ListingCard key={l.code} l={l} now={data!.now} showDeal eager={i < 4} />)
        ) : (
          <EmptyState
            icon="heart"
            title="Hali hech narsa saqlanmagan"
            text="E’lonlardagi yurak belgisini bosing: ular shu yerda to‘planadi va keyin oson topasiz."
            action={
              <>
                <ButtonLink href="/" icon="search">
                  E’lonlarni ko‘rish
                </ButtonLink>
                <ButtonLink href="/xarita" variant="secondary" icon="map">
                  Xaritada ko‘rish
                </ButtonLink>
              </>
            }
          />
        )}
      </div>
    </>
  );
}
