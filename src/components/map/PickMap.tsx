"use client";

import "leaflet/dist/leaflet.css";

import type L from "leaflet";
import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";

import { CENTER, markerIcon } from "./LeafletMap";

function Clicks({ onPick }: { onPick: (p: [number, number]) => void }) {
  useMapEvents({ click: (e) => onPick([+e.latlng.lat.toFixed(6), +e.latlng.lng.toFixed(6)]) });
  return null;
}

/** Xaritani bosib joyni belgilash */
export default function PickMap({ value, onChange }: { value: [number, number] | null; onChange: (p: [number, number]) => void }) {
  return (
    <MapContainer center={value ?? CENTER} zoom={value ? 16 : 13} className="size-full bg-sunken font-sans" scrollWheelZoom={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} />
      <Clicks onPick={onChange} />
      {value && (
        <Marker
          position={value}
          icon={markerIcon}
          draggable
          title="Belgini surib joyni aniqlashtiring"
          eventHandlers={{
            dragend: (e) => {
              const p = (e.target as L.Marker).getLatLng();
              onChange([+p.lat.toFixed(6), +p.lng.toFixed(6)]);
            },
          }}
        />
      )}
    </MapContainer>
  );
}
