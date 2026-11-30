import type { Metadata } from "next";

import { PageHeader } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Maxfiylik siyosati",
  alternates: { canonical: "/maxfiylik" },
};

const P = "mt-2 max-w-[65ch] leading-relaxed text-ink-2 sm:text-[1.0625rem]";

export default function Privacy() {
  return (
    <div className="container-page max-w-3xl py-6 sm:py-10">
      <PageHeader
        title="Maxfiylik siyosati"
        lead={
          <>
            {site.name} ({site.url.replace(/^https?:\/\//, "")}) foydalanuvchilarning shaxsiy ma’lumotlarini hurmat qiladi.
            Bu sahifada qaysi ma’lumotlarni yig‘ishimiz va ulardan qanday foydalanishimiz yozilgan.
          </>
        }
        crumbs={[{ label: "Bosh sahifa", href: "/" }, { label: "Maxfiylik siyosati" }]}
      />
      <article className="card divide-y divide-line px-4 sm:px-8 [&>section]:py-5 sm:[&>section]:py-7">
        <section>
          <h2 className="t-h2">Qanday ma’lumot yig‘iladi</h2>
          <p className={P}>
            Ariza shakli orqali siz yuborgan ism, telefon raqam, mulk turi, manzil va izoh. Shuningdek, suiiste’mollarning
            oldini olish uchun so‘rov yuborilgan IP manzil saqlanadi.
          </p>
        </section>
        <section>
          <h2 className="t-h2">Ma’lumot nima uchun ishlatiladi</h2>
          <p className={P}>
            Faqat siz bilan bog‘lanish, e’loningizni joylashtirish yoki sizga mos mulk haqida xabar berish uchun. Ma’lumotlar
            uchinchi shaxslarga sotilmaydi va berilmaydi.
          </p>
        </section>
        <section>
          <h2 className="t-h2">Ma’lumotni o‘chirish</h2>
          <p className={P}>
            Arizangizni o‘chirishni xohlasangiz, biz bilan bog‘laning
            {site.telegram ? ` (Telegram: @${site.telegram})` : ""}
            {site.phone ? ` yoki ${site.phone} raqamiga qo‘ng‘iroq qiling` : ""}.
          </p>
        </section>
      </article>
    </div>
  );
}
