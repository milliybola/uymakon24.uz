"use client";

import { toggleFavorite, useFavorites } from "@/lib/favorites";

export function HeartIcon({ filled = false, className = "size-[18px]" }: { filled?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${filled ? "text-fav" : ""} ${className}`}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}

type Props = {
  code: number;
  /** joylashuv va o‘lcham: masalan `absolute top-1 right-1 size-11` */
  className?: string;
  /**
   * true — bosish maydoni `className`dagi o‘lcham (44px bering), ko‘rinadigan doira esa 36px.
   * Kichik kartochkalarda rasmni to‘smaslik uchun.
   */
  compact?: boolean;
};

/** Sevimlilarga qo‘shish/olib tashlash. Rasm ustida turadi; havola ichida bo‘lsa ham havolani ochmaydi. */
export function FavoriteButton({ code, className = "", compact = false }: Props) {
  const on = useFavorites().includes(code);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(code);
      }}
      aria-pressed={on}
      aria-label={on ? "Sevimlilardan olib tashlash" : "Sevimlilarga qo‘shish"}
      className={`group/fav grid place-items-center rounded-full ${className}`}
    >
      <span
        className={`grid place-items-center rounded-full bg-white/95 text-ink shadow-[0_1px_4px_rgb(15_23_42/0.25)] transition-transform group-hover/fav:scale-105 group-active/fav:scale-95 ${compact ? "size-9" : "size-full"}`}
      >
        <HeartIcon filled={on} />
      </span>
    </button>
  );
}

/** Sevimlilar soni: `relative` ota elementning yuqori o‘ng burchagida */
export function FavoritesCount() {
  const n = useFavorites().length;
  if (!n) return null;
  return (
    <span className="absolute -top-1 -right-1.5 min-w-[18px] rounded-full bg-fav px-1 text-center text-[11px] leading-[18px] font-bold text-white tabular-nums ring-2 ring-white">
      <span className="sr-only">Saqlangan: </span>
      {n}
    </span>
  );
}
