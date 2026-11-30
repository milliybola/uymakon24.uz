import { ButtonLink, Icon } from "@/components/ui";

/** E’lon topilmadi: o‘chirilgan, muddati o‘tgan yoki raqam noto‘g‘ri */
export default function ListingNotFound() {
  return (
    <div className="container-page max-w-2xl py-10 sm:py-16">
      <div className="rounded-card border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand">
          <Icon name="search" className="size-7" strokeWidth={1.75} />
        </span>
        <h1 className="t-h2 mt-4">E’lon topilmadi</h1>
        <p className="t-small mx-auto mt-2 max-w-md">Bu e’lon o‘chirilgan, sotilgan yoki havola noto‘g‘ri bo‘lishi mumkin. Boshqa e’lonlarni ko‘rib chiqing.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href="/" icon="home">
            E’lonlarni ko‘rish
          </ButtonLink>
          <ButtonLink href="/xarita" variant="secondary" icon="map">
            Xaritada ko‘rish
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
