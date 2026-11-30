import type { ReactNode } from "react";

import type { CategorySlug, Deal } from "@/lib/types";

/**
 * Yagona ikonka to‘plami: 24×24, chiziqli, `currentColor`.
 * Emoji o‘rniga doim shu ishlatiladi. Yangi ikonka kerak bo‘lsa, shu yerga qo‘shiladi.
 */
const P = (d: string) => <path d={d} />;

const ICONS = {
  // navigatsiya
  home: (
    <>
      {P("M3 10.2a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6a2 2 0 0 1 .7 1.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z")}
      {P("M9 21v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7")}
    </>
  ),
  map: (
    <>
      {P("M9 4 3.6 6.2a1 1 0 0 0-.6.9v11.4a1 1 0 0 0 1.4.9L9 17.5l6 2.5 5.4-2.2a1 1 0 0 0 .6-.9V5.5a1 1 0 0 0-1.4-.9L15 6.5z")}
      {P("M9 4v13.5M15 6.5V20")}
    </>
  ),
  "map-pin": (
    <>
      {P("M20 10c0 5-5.5 10.2-7.4 11.8a1 1 0 0 1-1.2 0C9.5 20.2 4 15 4 10a8 8 0 0 1 16 0")}
      <circle cx="12" cy="10" r="3" />
    </>
  ),
  heart: P("M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      {P("M4 21a8 8 0 0 1 16 0")}
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      {P("M2.5 20a6.5 6.5 0 0 1 13 0M16 4.7a3.5 3.5 0 0 1 0 6.6M18.5 14.4a6.5 6.5 0 0 1 3 5.6")}
    </>
  ),
  plus: P("M5 12h14M12 5v14"),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      {P("m20 20-3.5-3.5")}
    </>
  ),
  sliders: P("M21 5h-7M10 5H3M21 12h-9M8 12H3M21 19h-5M12 19H3M14 3v4M8 10v4M16 17v4"),
  sort: P("m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"),
  "chevron-left": P("m15 18-6-6 6-6"),
  "chevron-right": P("m9 18 6-6-6-6"),
  "chevron-down": P("m6 9 6 6 6-6"),
  "chevron-up": P("m18 15-6-6-6 6"),
  "arrow-right": P("M5 12h14M13 6l6 6-6 6"),
  "arrow-left": P("M19 12H5M11 6l-6 6 6 6"),
  external: P("M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"),
  x: P("M18 6 6 18M6 6l12 12"),

  // mulk
  bed: P("M2 20v-7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7M4 11V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M12 4v7M2 17h20"),
  area: P("M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"),
  land: (
    <>
      {P("M12 21v-9M12 12c0-3 2-5.5 6-6 .3 3.6-1.9 6-6 6M12 15c0-2.4-1.6-4.4-5-4.8-.3 2.9 1.5 4.8 5 4.8")}
      {P("M5 21h14")}
    </>
  ),
  building: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      {P("M9.5 7h1M13.5 7h1M9.5 11h1M13.5 11h1M9.5 15h1M13.5 15h1M10 21.5v-2.5h4v2.5")}
    </>
  ),
  store: (
    <>
      {P("M4 10v9a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-9")}
      {P("M3 7.5 5 3h14l2 4.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0")}
      {P("M10 21v-5h4v5")}
    </>
  ),
  layers: P("M12 3 2.5 8 12 13l9.5-5zM2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5"),
  key: (
    <>
      <circle cx="8" cy="15" r="4.5" />
      {P("m11.3 11.7 8.2-8.2M16.5 6.5l3 3M14 9l2 2")}
    </>
  ),
  tag: (
    <>
      {P("M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z")}
      <circle cx="7.5" cy="7.5" r="1" fill="currentColor" stroke="none" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="4.5" width="18" height="17" rx="2" />
      {P("M16 2.5v4M8 2.5v4M3 10h18")}
    </>
  ),
  camera: (
    <>
      {P("M14.5 4h-5L7.5 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3.5z")}
      <circle cx="12" cy="13" r="3.2" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <circle cx="9" cy="9" r="2" />
      {P("m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21")}
    </>
  ),
  upload: P("M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"),

  // aloqa va amallar
  phone: P(
    "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  ),
  telegram: P("M21.5 3 2.5 10.5l6 2.5m13-10L8.5 13m13-10-4 17.5-9-7.5m0 0V19l3.3-3.2"),
  message: P("M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"),
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      {P("m8.6 13.5 6.8 4M15.4 6.5l-6.8 4")}
    </>
  ),
  locate: P("M3 11 22 2l-9 19-2-8z"),
  pencil: P("M17 3.5a2.1 2.1 0 0 1 3 3L7.5 19l-4 1 1-4zM15 5.5l3 3"),
  trash: P("M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"),
  logout: P("M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"),
  flag: P("M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1zM4 22v-7"),
  document: P("M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8"),
  smartphone: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2.5" />
      {P("M11 18h2")}
    </>
  ),
  shield: P("M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1zM9 12l2 2 4-4"),
  banknote: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      {P("M6 12h.01M18 12h.01")}
    </>
  ),

  // holat
  eye: (
    <>
      {P("M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12")}
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  "eye-off": P("M10.6 5.1A10 10 0 0 1 22 12a13 13 0 0 1-1.7 2.7M14.1 14.1a3 3 0 0 1-4.2-4.2M17.5 17.5A10.4 10.4 0 0 1 2 12a11.6 11.6 0 0 1 4.5-5.5M3 3l18 18"),
  clock: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      {P("M12 6.5V12l3.5 2")}
    </>
  ),
  check: P("M20 6 9 17l-5-5"),
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="9.5" />
      {P("m8.5 12.2 2.4 2.4 4.6-4.9")}
    </>
  ),
  "x-circle": (
    <>
      <circle cx="12" cy="12" r="9.5" />
      {P("m15 9-6 6M9 9l6 6")}
    </>
  ),
  alert: P("M21.7 18 13.7 4a2 2 0 0 0-3.4 0L2.3 18A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3M12 9v4M12 17h.01"),
  info: (
    <>
      <circle cx="12" cy="12" r="9.5" />
      {P("M12 16.5V11M12 7.5h.01")}
    </>
  ),
  "trending-down": P("M22 17 13.5 8.5l-5 5L2 7M16 17h6v-6"),
  star: P("M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"),
  crown: P("M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"),
  pause: P("M7 4.5h3v15H7zM14 4.5h3v15h-3z"),
  play: P("M7 4l12 8-12 8z"),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

/** Toifa va bitim turi uchun ikonka (lib/format’dagi emoji o‘rniga) */
export const CATEGORY_ICON: Record<CategorySlug, IconName> = { hovli: "home", kvartira: "building", yer: "land", tijorat: "store" };
export const DEAL_ICON: Record<Deal, IconName> = { sale: "tag", rent: "key", daily: "calendar" };

type Props = {
  name: IconName;
  /** Tailwind o‘lcham klassi; standart `size-5` (20px) */
  className?: string;
  /** To‘ldirilgan ko‘rinish (masalan, tanlangan yurak yoki yulduz) */
  filled?: boolean;
  strokeWidth?: number;
  /** Berilsa, ikonka ma’noli hisoblanadi (role="img"); berilmasa, bezak (aria-hidden) */
  label?: string;
};

export function Icon({ name, className = "size-5", filled = false, strokeWidth = 2, label }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {ICONS[name]}
    </svg>
  );
}
