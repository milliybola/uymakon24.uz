import Link from "next/link";
import type { ElementType, ReactNode } from "react";

import { Icon, type IconName } from "./Icon";

/* ---------- Card ---------- */

type CardProps = {
  as?: ElementType;
  /** ichki bo‘shliq: standart `card-pad` (16px / 20px) */
  padded?: boolean;
  /** bosiladigan kartochka: hover’da soya */
  interactive?: boolean;
  className?: string;
  children: ReactNode;
};

/** Oq yuza: 16px radius, 1px chegara. Soya faqat hover yoki suzuvchi elementlarda. */
export function Card({ as: Tag = "div", padded = true, interactive = false, className = "", children }: CardProps) {
  return <Tag className={`card ${padded ? "card-pad" : ""} ${interactive ? "card-hover" : ""} ${className}`}>{children}</Tag>;
}

/** Sarlavhali kartochka bo‘limi (e’lon sahifasidagi "Tavsif", "Joylashuv" kabi) */
export function CardSection({ title, action, className = "", children }: { title: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`card card-pad ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="t-h3">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/* ---------- Sarlavhalar ---------- */

type SectionHeaderProps = {
  title: string;
  subtitle?: ReactNode;
  icon?: IconName;
  /** o‘ngdagi "Barchasi" havolasi */
  href?: string;
  linkLabel?: string;
  /** havola o‘rniga istalgan element (masalan, saralash) */
  action?: ReactNode;
  as?: "h2" | "h3";
  className?: string;
};

/** Bo‘lim sarlavhasi: chapda nom (+izoh), o‘ngda "Barchasi →" yoki amal. */
export function SectionHeader({ title, subtitle, icon, href, linkLabel = "Barchasi", action, as: H = "h2", className = "" }: SectionHeaderProps) {
  return (
    <div className={`mb-4 flex items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <H className="t-h2 flex items-center gap-2">
          {icon && (
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand">
              <Icon name={icon} className="size-[1.125rem]" />
            </span>
          )}
          {title}
        </H>
        {subtitle && <p className="t-small mt-1">{subtitle}</p>}
      </div>
      {action}
      {href && (
        <Link href={href} className="link -my-2.5 inline-flex min-h-11 shrink-0 items-center gap-1 text-sm">
          {linkLabel}
          <Icon name="arrow-right" className="size-4" />
        </Link>
      )}
    </div>
  );
}

export type Crumb = { label: string; href?: string };

/** Non-yo‘l (breadcrumb). Oxirgi element joriy sahifa. */
export function Breadcrumbs({ items, className = "" }: { items: Crumb[]; className?: string }) {
  return (
    <nav aria-label="Yo‘l" className={`t-caption ${className}`}>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-0.5">
        {items.map((c, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <Icon name="chevron-right" className="size-3.5 text-slate-400" />}
            {c.href ? (
              <Link href={c.href} className="hover:text-brand hover:underline">
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink-2">
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type PageHeaderProps = { title: string; lead?: ReactNode; actions?: ReactNode; crumbs?: Crumb[]; className?: string };

/** Sahifa boshi: (breadcrumb) → h1 → izoh; o‘ngda amallar. Har sahifada bitta. */
export function PageHeader({ title, lead, actions, crumbs, className = "" }: PageHeaderProps) {
  return (
    <header className={`mb-6 sm:mb-8 ${className}`}>
      {crumbs && <Breadcrumbs items={crumbs} className="mb-3" />}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 max-w-2xl">
          <h1 className="t-h1">{title}</h1>
          {lead && <p className="t-lead mt-2">{lead}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </header>
  );
}

/* ---------- Bo‘sh holat ---------- */

type EmptyStateProps = { icon?: IconName; title: string; text?: ReactNode; action?: ReactNode; className?: string };

/** Ro‘yxat bo‘sh bo‘lganda. Grid ichida butun qatorni egallaydi. */
export function EmptyState({ icon = "search", title, text, action, className = "" }: EmptyStateProps) {
  return (
    <div className={`col-span-full rounded-card border border-dashed border-line-strong bg-surface px-6 py-12 text-center ${className}`}>
      <span className="mx-auto grid size-14 place-items-center rounded-full bg-brand-50 text-brand">
        <Icon name={icon} className="size-7" strokeWidth={1.75} />
      </span>
      <h3 className="t-h3 mt-4">{title}</h3>
      {text && <p className="t-small mx-auto mt-1.5 max-w-md">{text}</p>}
      {action && <div className="mt-5 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  );
}

/* ---------- Xabar (inline banner) ---------- */

type NoticeTone = "info" | "success" | "warning" | "danger";
const NOTICE: Record<NoticeTone, { cls: string; icon: IconName }> = {
  info: { cls: "border-info/20 bg-info-soft/60 text-info-ink", icon: "info" },
  success: { cls: "border-success/25 bg-success-soft/60 text-success-ink", icon: "check-circle" },
  warning: { cls: "border-warning/25 bg-warning-soft/70 text-warning-ink", icon: "alert" },
  danger: { cls: "border-danger/25 bg-danger-soft/60 text-danger-ink", icon: "x-circle" },
};

/** Sahifa ichidagi xabar: muvaffaqiyat, ogohlantirish, xato. `danger` — role="alert". */
export function Notice({ tone = "info", title, icon, className = "", children }: { tone?: NoticeTone; title?: string; icon?: IconName; className?: string; children?: ReactNode }) {
  const n = NOTICE[tone];
  return (
    <div role={tone === "danger" ? "alert" : "status"} className={`flex gap-3 rounded-control border p-3.5 text-sm leading-relaxed ${n.cls} ${className}`}>
      <Icon name={icon ?? n.icon} className="mt-0.5 size-5" />
      <div className="min-w-0">
        {title && <b className="block font-bold">{title}</b>}
        {children}
      </div>
    </div>
  );
}

/* ---------- Skeleton ---------- */

/** Yuklanish o‘rinbosari. O‘lchamni className bilan bering: `<Skeleton className="h-5 w-2/3" />` */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}
