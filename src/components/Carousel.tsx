"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { Icon } from "@/components/ui";

/**
 * Gorizontal lenta: telefonda barmoq bilan suriladi (scroll-snap), kompyuterda sarlavha yonida
 * oldinga/orqaga tugmalari chiqadi (faqat sig‘magan bo‘lsa). Bolalar `<li>` bo‘lishi kerak.
 */
export function Carousel({ header, label, children }: { header: ReactNode; label: string; children: ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const [can, setCan] = useState({ prev: false, next: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const prev = el.scrollLeft > 4;
      const next = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setCan((c) => (c.prev === prev && c.next === next ? c : { prev, next }));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth });
  };
  const arrow = "btn btn-secondary btn-icon rounded-full";

  return (
    <>
      <div className="mb-4 flex items-end justify-between gap-3">
        {header}
        {(can.prev || can.next) && (
          <div className="hidden shrink-0 gap-2 md:flex">
            <button type="button" className={arrow} aria-label="Oldingilari" disabled={!can.prev} onClick={() => move(-1)}>
              <Icon name="chevron-left" />
            </button>
            <button type="button" className={arrow} aria-label="Keyingilari" disabled={!can.next} onClick={() => move(1)}>
              <Icon name="chevron-right" />
            </button>
          </div>
        )}
      </div>
      <ul
        ref={ref}
        aria-label={label}
        className="scroll-x -mx-4 snap-x snap-mandatory scroll-px-4 gap-3 px-4 motion-safe:scroll-smooth sm:mx-0 sm:scroll-px-0 sm:gap-4 sm:px-0"
      >
        {children}
      </ul>
    </>
  );
}
