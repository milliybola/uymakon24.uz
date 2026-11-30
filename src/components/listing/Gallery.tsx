"use client";

/* eslint-disable @next/next/no-img-element -- rasmlar backenddan tayyor o‘lchamlarda keladi */
import { useEffect, useRef, useState } from "react";

import { blurhashColor, Photo } from "@/components/Photo";
import { Icon } from "@/components/ui";
import type { ListingImage } from "@/lib/types";

/** Kompyuterdagi mozaika: rasm soniga qarab to‘r va har bir katakning o‘rni (telefonda bularning ta’siri yo‘q). */
function mosaic(count: number): { grid: string; tiles: string[] } {
  const big = "md:col-span-2 md:row-span-2";
  if (count >= 5) return { grid: "md:grid-cols-4", tiles: [big, "", "", "", ""] };
  if (count >= 3) return { grid: "md:grid-cols-3", tiles: [big, "", ""] };
  if (count === 2) return { grid: "md:grid-cols-2", tiles: ["md:row-span-2", "md:row-span-2"] };
  return { grid: "md:grid-cols-1", tiles: ["md:row-span-2"] };
}

type Props = {
  images: ListingImage[];
  title: string;
  seed: number;
  /** yopilgan e’lon: rasmlar oq-qora ko‘rinadi */
  muted?: boolean;
  /** rasm ustidagi qo‘shimcha elementlar (ulashish, sevimli, belgilar) */
  children?: React.ReactNode;
};

/**
 * E’lon rasmlari. Telefonda barmoq bilan suriladigan lenta (hisoblagich bilan), kompyuterda mozaika.
 * Rasm bosilsa to‘liq ekran ochiladi: klaviatura (← → Esc), surish, pastda kichik rasmlar.
 * Bitta DOM ikkala ko‘rinishga xizmat qiladi, shuning uchun rasmlar ikki marta yuklanmaydi.
 */
export function Gallery({ images, title, seed, muted = false, children }: Props) {
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState<number | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const n = images.length;
  const count = Math.max(n, 1);
  const { grid, tiles } = mosaic(count);
  const hiddenOnDesktop = n - tiles.length;
  const gray = muted ? "grayscale" : "";

  const open = (i: number) => {
    if (!n) return;
    setFull(i);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();
  const step = (d: number) => setFull((i) => (i === null ? i : (i + d + n) % n));

  const isOpen = full !== null;
  // to‘liq ekran ochiq paytda sahifa aylanmaydi; fokus "Yopish" tugmasiga o‘tadi (yopilganda brauzer uni qaytaradi)
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);
  // kichik rasmlar lentasi joriy rasmga suriladi
  useEffect(() => {
    if (full === null) return;
    thumbs.current?.children[full]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [full]);

  const onClosed = () => {
    // telefonda lenta to‘liq ekranda ko‘rilgan oxirgi rasmda qoladi
    const el = track.current;
    if (el && full !== null && el.scrollWidth > el.clientWidth) el.scrollTo({ left: full * el.clientWidth, behavior: "instant" });
    setFull(null);
  };

  const alt = (i: number) => `${title}: rasm ${i + 1}`;

  return (
    <div className="relative -mx-4 sm:mx-0">
      <div
        ref={track}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.clientWidth) setIndex(Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)));
        }}
        className={`scroll-x aspect-[4/3] snap-x snap-mandatory bg-sunken sm:rounded-card md:grid md:aspect-auto md:h-[420px] md:grid-rows-2 md:gap-2 md:overflow-hidden md:bg-transparent lg:h-[480px] ${grid}`}
      >
        {n === 0 ? (
          <div className="size-full">
            <Photo alt={`${title}: rasm yo‘q`} seed={seed} className={gray} />
          </div>
        ) : (
          images.map((img, i) => {
            const last = i === tiles.length - 1 && hiddenOnDesktop > 0;
            return (
              <button
                key={i}
                type="button"
                onClick={() => open(i)}
                aria-label={`${i + 1}-rasmni kattalashtirish (jami ${n} ta)`}
                className={`group/tile relative h-full w-full shrink-0 snap-center overflow-hidden bg-sunken focus-visible:-outline-offset-2 md:w-auto ${i < tiles.length ? tiles[i] : "md:hidden"}`}
              >
                {i === 0 ? (
                  <picture>
                    <source media="(min-width: 768px)" srcSet={img.large} />
                    <img
                      src={img.medium}
                      alt={alt(0)}
                      fetchPriority="high"
                      decoding="async"
                      className={`size-full object-cover transition-transform duration-300 md:group-hover/tile:scale-[1.02] ${gray}`}
                      style={{ backgroundColor: blurhashColor(img.blurhash) }}
                    />
                  </picture>
                ) : (
                  <Photo src={img.medium} alt={alt(i)} seed={seed + i} blurhash={img.blurhash} className={`transition-transform duration-300 md:group-hover/tile:scale-[1.03] ${gray}`} />
                )}
                {last && (
                  <span className="absolute inset-0 hidden place-items-center bg-slate-900/55 text-xl font-bold text-white tabular-nums md:grid" aria-hidden="true">
                    +{hiddenOnDesktop}
                  </span>
                )}
              </button>
            );
          })
        )}
      </div>

      {n > 0 && (
        <>
          {/* telefon: hisoblagich */}
          {n > 1 && (
            <span className="badge pointer-events-none absolute right-3 bottom-3 h-7 gap-1.5 bg-slate-900/75 px-2.5 text-[0.8125rem] text-white tabular-nums md:hidden">
              <Icon name="camera" className="size-3.5" />
              <span className="sr-only">Rasm: </span>
              {index + 1} / {n}
            </span>
          )}
          {/* kompyuter: barcha rasmlar */}
          {n > 1 && (
            <button type="button" onClick={() => open(0)} className="btn btn-secondary btn-sm absolute right-3 bottom-3 hidden shadow-raised md:inline-flex">
              <Icon name="image" className="size-4" />
              Barcha rasmlar · {n}
            </button>
          )}
        </>
      )}
      {children}

      <dialog
        ref={dialog}
        onClose={onClosed}
        onKeyDown={(e) => {
          if (n < 2) return;
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
        aria-label={`${title}: rasmlar`}
        className="on-dark fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-slate-950 p-0 text-white backdrop:bg-slate-950"
      >
        {full !== null && images[full] && (
          <div className="flex h-full flex-col">
            <div className="flex shrink-0 items-center justify-between gap-3 py-2 pr-2 pl-4">
              <p className="text-sm font-semibold tabular-nums" aria-live="polite">
                {full + 1} / {n}
                <span className="sr-only"> rasm</span>
              </p>
              <button type="button" onClick={close} ref={closeBtn} className="btn h-11 gap-1.5 px-3 text-white hover:bg-white/10">
                <Icon name="x" />
                Yopish
              </button>
            </div>

            <div
              className="relative min-h-0 flex-1 touch-pan-y select-none"
              onClick={(e) => e.target === e.currentTarget && close()}
              onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
              onTouchEnd={(e) => {
                const t = touch.current;
                touch.current = null;
                if (!t) return;
                const dx = e.changedTouches[0].clientX - t.x;
                const dy = e.changedTouches[0].clientY - t.y;
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
                  if (n > 1) step(dx < 0 ? 1 : -1);
                } else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.5) close();
              }}
            >
              <img
                key={full}
                src={images[full].large}
                alt={alt(full)}
                width={images[full].width || undefined}
                height={images[full].height || undefined}
                draggable={false}
                className="absolute inset-0 m-auto max-h-full max-w-full object-contain sm:px-16"
              />
              {n > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Oldingi rasm"
                    onClick={() => step(-1)}
                    className="absolute top-1/2 left-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/70 sm:left-3 sm:bg-white/10 sm:hover:bg-white/20"
                  >
                    <Icon name="chevron-left" className="size-6" />
                  </button>
                  <button
                    type="button"
                    aria-label="Keyingi rasm"
                    onClick={() => step(1)}
                    className="absolute top-1/2 right-2 grid size-12 -translate-y-1/2 place-items-center rounded-full bg-black/45 text-white transition-colors hover:bg-black/70 sm:right-3 sm:bg-white/10 sm:hover:bg-white/20"
                  >
                    <Icon name="chevron-right" className="size-6" />
                  </button>
                </>
              )}
            </div>

            {n > 1 ? (
              <div ref={thumbs} className="scroll-x shrink-0 justify-start gap-2 px-4 pt-3 pb-[max(0.75rem,var(--safe-b))] sm:justify-center">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setFull(i)}
                    aria-label={`${i + 1}-rasm`}
                    aria-current={i === full ? "true" : undefined}
                    className={`h-14 w-[4.5rem] shrink-0 overflow-hidden rounded-lg transition-opacity sm:h-16 sm:w-24 ${i === full ? "opacity-100 ring-2 ring-white" : "opacity-55 hover:opacity-90"}`}
                  >
                    <img src={img.thumb} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="h-[max(0.75rem,var(--safe-b))] shrink-0" />
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
