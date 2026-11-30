"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { checkLogin, startLogin } from "@/app/account-actions";
import { Button, buttonClass, Icon, Notice } from "@/components/ui";

type State = { kind: "idle" } | { kind: "starting" } | { kind: "waiting"; botUrl: string } | { kind: "error"; message: string; expired?: boolean };

const STEPS = [
  { title: "Tugmani bosing", text: "Telegram’da UyMakon24 boti ochiladi." },
  { title: "Raqamingizni yuboring", text: "Botda “Start”, keyin “Raqamni yuborish” tugmasini bosing." },
  { title: "Shu sahifaga qayting", text: "Kirish o‘zi yakunlanadi, hech narsa yozish shart emas." },
];

/** Telegram bot orqali kirish: token olinadi, bot ochiladi, tasdiqlanguncha har 2 soniyada tekshiriladi. */
export function LoginPanel({ title = "Telegram orqali kiring", text }: { title?: string; text?: string }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "idle" });
  const token = useRef<string | null>(null);

  useEffect(() => {
    if (state.kind !== "waiting") return;
    let stop = false;
    const started = Date.now();
    const tick = async () => {
      if (stop || !token.current) return;
      const r = await checkLogin(token.current);
      if (stop) return;
      if (r === "ok") return router.refresh();
      if (r === "expired" || Date.now() - started > 10 * 60_000) {
        return setState({ kind: "error", expired: true, message: "Kirish muddati tugadi. Qayta urinib ko‘ring." });
      }
      setTimeout(tick, 2000);
    };
    const t = setTimeout(tick, 1500);
    return () => {
      stop = true;
      clearTimeout(t);
    };
  }, [state, router]);

  const begin = async () => {
    // Safari va mobil brauzerlar asinxron ochilgan oynani bloklamasligi uchun oyna oldindan ochiladi
    const win = window.open("", "_blank");
    setState({ kind: "starting" });
    const r = await startLogin().catch(() => ({ error: "Ulanishda xatolik. Qayta urinib ko‘ring." }));
    if ("error" in r) {
      win?.close();
      return setState({ kind: "error", message: r.error });
    }
    token.current = r.token;
    if (r.botUrl) {
      if (win) win.location.href = r.botUrl;
      else window.location.href = r.botUrl;
    } else win?.close(); // sinov rejimi: bot yo‘q, darhol kiriladi
    setState({ kind: "waiting", botUrl: r.botUrl });
  };

  const waiting = state.kind === "waiting";
  /** kutish holatida 1-qadam bajarilgan, 2-qadam joriy */
  const current = waiting ? 1 : 0;

  return (
    <div className="mx-auto max-w-md rounded-panel border border-line bg-surface p-5 sm:p-8">
      <span className="grid size-14 place-items-center rounded-card bg-telegram text-white">
        <Icon name="telegram" className="size-7" />
      </span>
      <h1 className="t-h1 mt-4">{title}</h1>
      <p className="t-lead mt-2 sm:text-base">{text ?? "E’lon berish bepul. Raqamingiz Telegram orqali tasdiqlanadi: SMS kerak emas."}</p>

      <ol className="mt-6 space-y-4">
        {STEPS.map((s, i) => {
          const done = waiting && i < current;
          const active = waiting && i === current;
          return (
            <li key={s.title} className="flex gap-3" aria-current={active ? "step" : undefined}>
              <span className={`tnum grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? "bg-success text-white" : active ? "bg-brand text-white" : "bg-brand-50 text-brand-700"}`}>
                {done ? <Icon name="check" className="size-4" strokeWidth={3} label="Bajarildi" /> : i + 1}
              </span>
              <span className="min-w-0 pt-0.5">
                <b className="block text-[0.9375rem] font-bold">{s.title}</b>
                <span className="t-small block">{s.text}</span>
              </span>
            </li>
          );
        })}
      </ol>

      <div className="mt-6" aria-live="polite">
        {state.kind === "error" && (
          <Notice tone="danger" title={state.expired ? "Vaqt tugadi" : "Kirishni boshlab bo‘lmadi"} className="mb-3">
            {state.message}
            {!state.expired && <span className="mt-1 block">Internetingizni tekshiring. Yana chiqmasa, pastdagi ariza orqali yozing: o‘zimiz bog‘lanamiz.</span>}
          </Notice>
        )}

        {waiting ? (
          <div className="rounded-control border border-line bg-canvas p-4">
            <p className="flex items-center gap-2.5 font-bold" role="status">
              <span className="spinner text-telegram" aria-hidden="true" />
              Botda tasdiqlash kutilmoqda…
            </p>
            <p className="t-small mt-1.5">Raqamni yuborganingizdan so‘ng bu sahifa o‘zi yangilanadi. Sahifani yopmang.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {state.botUrl && (
                <a href={state.botUrl} target="_blank" rel="noopener" className={buttonClass({ variant: "telegram", className: "flex-1" })}>
                  <Icon name="telegram" className="size-[1.125rem]" />
                  Botni qayta ochish
                </a>
              )}
              <Button variant="secondary" onClick={() => setState({ kind: "idle" })}>
                Bekor qilish
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="telegram" size="lg" block icon="telegram" loading={state.kind === "starting"} onClick={begin}>
            {state.kind === "starting" ? "Bot ochilmoqda…" : state.kind === "error" ? "Qayta urinish" : "Telegram orqali kirish"}
          </Button>
        )}
      </div>

      <p className="t-caption mt-4 flex items-start gap-1.5">
        <Icon name="shield" className="size-4" />
        Parol ham, SMS kod ham kerak emas. Telegram bo‘lmasa, avval uni telefoningizga o‘rnating.
      </p>

      <p className="divider t-small mt-5 pt-4">
        Uy izlayapsizmi yoki e’lonni o‘zingiz joylay olmayapsizmi?{" "}
        <Link href="/ariza" className="link">
          Ariza qoldiring
        </Link>
      </p>
    </div>
  );
}
