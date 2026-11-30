/* eslint-disable @next/next/no-img-element -- rasmlar backenddan tayyor o‘lchamlarda keladi */

const GRADS = [
  ["#7c9a6b", "#d8c3a5"],
  ["#8fa3b8", "#e7d9c4"],
  ["#a47551", "#e6ccb2"],
  ["#5f7a8a", "#c9d6df"],
  ["#b08968", "#ede0d4"],
  ["#6b8f71", "#d9e4c8"],
  ["#9a8c98", "#f2e9e4"],
  ["#4a6fa5", "#c0d6df"],
];

const B83 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz#$%*+,-.:;=?@[]^_{|}~";

/** Blurhash’ning o‘rtacha rangi (DC komponenti). To‘liq dekodlash kerak emas: rasm yuklanguncha fon sifatida turadi. */
export function blurhashColor(hash?: string | null): string | undefined {
  if (!hash || hash.length < 6) return undefined;
  let v = 0;
  for (let i = 2; i < 6; i++) {
    const d = B83.indexOf(hash[i]);
    if (d < 0) return undefined;
    v = v * 83 + d;
  }
  return `#${v.toString(16).padStart(6, "0").slice(-6)}`;
}

type Props = {
  src?: string | null;
  alt: string;
  /** rasm bo‘lmaganda o‘rinbosar rangini tanlaydi (e’lon kodi) */
  seed: number;
  className?: string;
  /** ekranning birinchi qismidagi rasmlar uchun (LCP) */
  eager?: boolean;
  /** backenddan kelgan blurhash: rasm yuklanguncha o‘rtacha rangi ko‘rinadi */
  blurhash?: string | null;
};

/**
 * E’lon rasmi. Ota element o‘lchamni belgilaydi (`aspect-[4/3]` + `overflow-hidden`), rasm uni to‘ldiradi,
 * shuning uchun sahifa "sakramaydi". Rasm bo‘lmasa, e’lon kodiga qarab rangli o‘rinbosar.
 */
export function Photo({ src, alt, seed, className = "", eager = false, blurhash }: Props) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
        className={`size-full bg-sunken object-cover ${className}`}
        style={{ backgroundColor: blurhashColor(blurhash) }}
      />
    );
  }
  const [a, b] = GRADS[Math.abs(seed) % GRADS.length];
  return (
    <div role={alt ? "img" : undefined} aria-label={alt || undefined} aria-hidden={alt ? undefined : true} className={`relative size-full ${className}`} style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}>
      <svg viewBox="0 0 24 24" className="absolute top-1/2 left-1/2 size-10 max-h-1/2 -translate-1/2 text-white/70" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 10.2a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6a2 2 0 0 1 .7 1.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <path d="M9 21v-7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v7" />
      </svg>
    </div>
  );
}
