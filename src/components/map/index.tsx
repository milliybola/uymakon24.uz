"use client";

import dynamic from "next/dynamic";

const Loading = () => <div className="size-full animate-pulse bg-sunken" role="status" aria-label="Xarita yuklanmoqda" />;

/** Leaflet faqat brauzerda ishlaydi, shuning uchun serverda render qilinmaydi. */
export const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false, loading: Loading });
export type { Pin } from "./LeafletMap";

export const PickMap = dynamic(() => import("./PickMap"), { ssr: false, loading: Loading });
