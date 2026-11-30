"use client"; // xato chegarasi faqat client komponent bo‘la oladi

import { useEffect } from "react";

import { Button, ButtonLink, Icon } from "@/components/ui";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page max-w-xl py-14 text-center sm:py-24" role="alert">
      <span className="mx-auto grid size-16 place-items-center rounded-full bg-danger-soft text-danger-ink">
        <Icon name="alert" className="size-8" strokeWidth={1.75} />
      </span>
      <h1 className="t-h1 mt-5">Nimadir xato ketdi</h1>
      <p className="t-lead mx-auto mt-3 max-w-md">Sahifani ochib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring. Muammo bizda bo‘lsa, tez orada tuzatamiz.</p>
      <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
        <Button size="lg" onClick={() => retry()}>
          Qayta urinish
        </Button>
        <ButtonLink href="/" size="lg" variant="secondary" icon="home">
          Bosh sahifaga
        </ButtonLink>
      </div>
    </div>
  );
}
