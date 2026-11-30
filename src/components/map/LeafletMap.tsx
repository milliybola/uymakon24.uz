"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, useMap, ZoomControl } from "react-leaflet";

import type { Deal } from "@/lib/types";

/**
 * Xaritadagi belgi. `label` bo‘sh bo‘lmasa narx yorlig‘i, bo‘sh bo‘lsa joy belgisi (tomchi) chiziladi.
 * `title`: ekran o‘quvchi va sichqoncha uchun to‘liq nom (berilmasa `label`).
 */
export type Pin = { id: number; lat: number; lng: number; label: string; top?: boolean; title?: string };

/** G‘allaorol markazi */
export const CENTER: [number, number] = [40.0255, 67.5925];

/** Tanlangan narx yorlig‘ining rangi: bitim turi bo‘yicha (DESIGN.md) */
const ACTIVE_COLOR: Record<Deal, string> = { sale: "var(--color-sale)", rent: "var(--color-rent)", daily: "var(--color-daily)" };

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Joy belgisi: narxsiz, bitta nuqtani ko‘rsatish uchun (PickMap ham shuni ishlatadi) */
export const markerIcon = L.divIcon({ className: "", iconSize: [0, 0], html: '<span class="map-marker"></span>' });

function pinIcon(label: string, active: boolean, top: boolean, deal: Deal) {
  if (!label) return markerIcon;
  const cls = active ? "is-active" : top ? "is-top" : "";
  return L.divIcon({
    className: "",
    iconSize: [0, 0],
    html: `<span class="price-pin ${cls}" style="--pin-active:${ACTIVE_COLOR[deal]}">${esc(label)}</span>`,
  });
}

const dotIcon = L.divIcon({ className: "", iconSize: [0, 0], html: '<span class="me-dot"></span>' });

function Fly({ to, zoom }: { to: [number, number] | null; zoom?: number }) {
  const map = useMap();
  useEffect(() => {
    if (!to) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    map.flyTo(to, zoom ?? Math.max(map.getZoom(), 15), { duration: 0.6, animate: !reduce });
  }, [to, zoom, map]);
  return null;
}

function FitPins({ pins, enabled }: { pins: Pin[]; enabled: boolean }) {
  const map = useMap();
  useEffect(() => {
    if (!enabled || pins.length < 2) return;
    map.fitBounds(L.latLngBounds(pins.map((p) => [p.lat, p.lng])), { padding: [60, 60], maxZoom: 15 });
  }, [pins, enabled, map]);
  return null;
}

export default function LeafletMap({
  pins,
  activeId = null,
  onSelect,
  me = null,
  flyTo = null,
  zoom = 13,
  interactive = true,
  fit = false,
  deal = "sale",
}: {
  pins: Pin[];
  activeId?: number | null;
  onSelect?: (id: number) => void;
  me?: [number, number] | null;
  flyTo?: [number, number] | null;
  zoom?: number;
  interactive?: boolean;
  fit?: boolean;
  /** tanlangan yorliq rangi uchun bitim turi */
  deal?: Deal;
}) {
  const center = useMemo<[number, number]>(() => (pins.length === 1 ? [pins[0].lat, pins[0].lng] : CENTER), [pins]);
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      scrollWheelZoom={interactive}
      dragging={interactive}
      zoomControl={false}
      attributionControl
      className="size-full bg-sunken font-sans"
    >
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      {pins.map((p) => (
        <Marker
          key={p.id}
          position={[p.lat, p.lng]}
          icon={pinIcon(p.label, p.id === activeId, !!p.top, deal)}
          zIndexOffset={p.id === activeId ? 1000 : p.top ? 500 : 0}
          eventHandlers={onSelect ? { click: () => onSelect(p.id) } : undefined}
          keyboard={!!onSelect}
          interactive={!!onSelect}
          title={onSelect ? (p.title ?? p.label) : undefined}
        />
      ))}
      {interactive && <ZoomControl position="topright" zoomInTitle="Kattalashtirish" zoomOutTitle="Kichiklashtirish" />}
      {me && <Marker position={me} icon={dotIcon} interactive={false} />}
      <Fly to={flyTo} />
      <FitPins pins={pins} enabled={fit} />
    </MapContainer>
  );
}
