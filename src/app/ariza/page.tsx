import type { Metadata } from "next";
import Link from "next/link";

import { LeadForm } from "@/components/LeadForm";
import { ButtonLink, Icon, PageHeader, type IconName } from "@/components/ui";
import { formatPhone, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Ariza qoldirish",
  description: "G‘allaorolda uy, yer yoki do‘kon izlayapsizmi yoki sotmoqchimisiz? Ariza qoldiring, biz bog‘lanamiz.",
  alternates: { canonical: "/ariza" },
};

const STEPS: [IconName, string, string][] = [
  ["document", "Ariza qoldirasiz", "Ism, telefon va mulk haqida qisqacha."],
  ["phone", "Biz bog‘lanamiz", "Ma’lumot va rasmlarni aniqlashtiramiz."],
  ["check-circle", "E’lon joylanadi", "Xaridorlar sizga to‘g‘ridan-to‘g‘ri qo‘ng‘iroq qiladi."],
];

export default function SellPage() {
  return (
    <div className="container-page py-6 sm:py-10">
      <div className="grid gap-x-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:grid-rows-[auto_1fr]">
        <PageHeader
          title="Ariza qoldirish"
          lead="Uy, yer yoki do‘kon izlayapsizmi? Yoki e’lonni o‘zingiz joylashtirishni xohlamaysizmi? Ariza qoldiring, biz siz bilan bog‘lanamiz."
        />

        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <LeadForm />
        </div>

        <div className="mt-8 md:col-start-1 md:row-start-2 md:mt-0">
          <h2 className="t-overline">Qanday ishlaydi</h2>
          <ol className="mt-3 space-y-4">
            {STEPS.map(([icon, t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-control bg-brand-50 text-brand">
                  <Icon name={icon} />
                </span>
                <span className="min-w-0">
                  <b className="block font-bold">
                    <span className="tnum text-ink-3">{i + 1}.</span> {t}
                  </b>
                  <span className="t-small block">{d}</span>
                </span>
              </li>
            ))}
          </ol>

          {(site.phone || site.telegram) && (
            <div className="divider mt-6 pt-5">
              <p className="t-small">Yozishni xohlamasangiz, to‘g‘ridan-to‘g‘ri bog‘laning:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {site.phone && (
                  <ButtonLink href={`tel:${site.phone}`} variant="secondary" icon="phone" className="tnum">
                    {formatPhone(site.phone)}
                  </ButtonLink>
                )}
                {site.telegram && (
                  <ButtonLink href={`https://t.me/${site.telegram}`} variant="telegram" icon="telegram">
                    Telegram
                  </ButtonLink>
                )}
              </div>
            </div>
          )}

          <p className="t-small divider mt-6 pt-5">
            E’lonni o‘zingiz joylamoqchimisiz? Bu bepul va bir necha daqiqa oladi.{" "}
            <Link href="/elon-berish" className="link">
              E’lon berish
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
