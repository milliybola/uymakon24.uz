import type { Metadata } from "next";

import { ButtonLink, Icon } from "@/components/ui";

export const metadata: Metadata = { title: "Sahifa topilmadi" };

export default function NotFound() {
  return (
    <div className="container-page max-w-xl py-14 text-center sm:py-24">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-brand-50 text-brand">
        <Icon name="search" className="size-8" strokeWidth={1.75} />
      </span>
      <p className="t-overline tnum mt-5">Xato 404</p>
      <h1 className="t-h1 mt-1">Sahifa topilmadi</h1>
      <p className="t-lead mx-auto mt-3 max-w-md">Havola noto‘g‘ri yozilgan yoki e’lon saytdan olib tashlangan bo‘lishi mumkin.</p>
      <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
        <ButtonLink href="/" size="lg" icon="home">
          Bosh sahifaga
        </ButtonLink>
        <ButtonLink href="/xarita" size="lg" variant="secondary" icon="map">
          Xaritadan izlash
        </ButtonLink>
      </div>
    </div>
  );
}
