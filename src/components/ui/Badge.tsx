import type { ReactNode } from "react";

import { dealName } from "@/lib/format";
import type { Deal, MyListingStatus } from "@/lib/types";

import { DEAL_ICON, Icon, type IconName } from "./Icon";

export type BadgeTone = "neutral" | "brand" | "sale" | "rent" | "daily" | "success" | "warning" | "danger" | "info" | "accent" | "vip" | "dark" | "light";

/** soft — och fon + to‘q matn (oq yuzada); solid — to‘liq rang (rasm ustida yoki kuchli urg‘u) */
const SOFT: Record<BadgeTone, string> = {
  neutral: "bg-sunken text-ink-2",
  brand: "bg-brand-50 text-brand-700",
  sale: "bg-sale-soft text-brand-700",
  rent: "bg-rent-soft text-info-ink",
  daily: "bg-daily-soft text-daily",
  success: "bg-success-soft text-success-ink",
  warning: "bg-warning-soft text-warning-ink",
  danger: "bg-danger-soft text-danger-ink",
  info: "bg-info-soft text-info-ink",
  accent: "bg-accent-soft text-warning-ink",
  vip: "bg-vip text-vip-ink",
  dark: "bg-slate-900/85 text-white",
  light: "bg-white/95 text-ink shadow-card",
};
const SOLID: Record<BadgeTone, string> = {
  ...SOFT,
  neutral: "bg-slate-600 text-white",
  brand: "bg-brand text-white",
  sale: "bg-sale text-white",
  rent: "bg-rent text-white",
  daily: "bg-daily text-white",
  success: "bg-success text-white",
  warning: "bg-warning text-white",
  danger: "bg-danger text-white",
  info: "bg-info text-white",
  accent: "bg-accent text-accent-ink",
};

type BadgeProps = { tone?: BadgeTone; solid?: boolean; size?: "sm" | "md"; icon?: IconName; className?: string; children: ReactNode };

export function Badge({ tone = "neutral", solid = false, size = "md", icon, className = "", children }: BadgeProps) {
  return (
    <span className={`badge ${size === "sm" ? "badge-sm" : ""} ${(solid ? SOLID : SOFT)[tone]} ${className}`}>
      {icon && <Icon name={icon} className={size === "sm" ? "size-3" : "size-3.5"} strokeWidth={2.5} />}
      {children}
    </span>
  );
}

/* ---------- E’lon belgilari ---------- */

export type ListingBadgeKind = "top" | "vip" | "new" | "drop" | "sold" | "rented" | "inactive";

const LISTING: Record<ListingBadgeKind, { text: string; tone: BadgeTone; solid?: boolean; icon?: IconName; cls?: string }> = {
  top: { text: "TOP", tone: "accent", solid: true, icon: "star", cls: "tracking-wide" },
  vip: { text: "VIP", tone: "vip", icon: "crown", cls: "tracking-wide" },
  new: { text: "Yangi", tone: "light" },
  drop: { text: "Narx tushdi", tone: "success", icon: "trending-down" },
  sold: { text: "Sotilgan", tone: "dark" },
  rented: { text: "Ijaraga berilgan", tone: "dark" },
  inactive: { text: "Faol emas", tone: "dark" },
};

/** E’lon belgilari: TOP, VIP, Yangi, Narx tushdi, Sotilgan / Ijaraga berilgan */
export function ListingBadge({ kind, size, className = "" }: { kind: ListingBadgeKind; size?: "sm" | "md"; className?: string }) {
  const b = LISTING[kind];
  return (
    <Badge tone={b.tone} solid={b.solid} size={size} icon={b.icon} className={`${b.cls ?? ""} ${className}`}>
      {b.text}
    </Badge>
  );
}

/** Yopilgan e’lon uchun to‘g‘ri belgi turi (faol bo‘lsa null) */
export function closedKind(status: string): ListingBadgeKind | null {
  if (status === "active") return null;
  return status === "sold" ? "sold" : status === "rented" ? "rented" : "inactive";
}

/* ---------- Bitim turi ---------- */

/** Sotuv (to‘q ko‘k) / Ijara (moviy-yashil) / Kunlik (binafsha) */
export function DealBadge({ deal, solid = false, size, withIcon = false, className }: { deal: Deal; solid?: boolean; size?: "sm" | "md"; withIcon?: boolean; className?: string }) {
  return (
    <Badge tone={deal} solid={solid} size={size} icon={withIcon ? DEAL_ICON[deal] : undefined} className={className}>
      {dealName(deal)}
    </Badge>
  );
}

/* ---------- Moderatsiya holati (Mening e’lonlarim) ---------- */

export const STATUS_META: Record<MyListingStatus, { label: string; tone: BadgeTone; icon?: IconName }> = {
  draft: { label: "Qoralama", tone: "neutral", icon: "pencil" },
  pending: { label: "Tekshiruvda", tone: "warning", icon: "clock" },
  active: { label: "Faol", tone: "success", icon: "check" },
  rejected: { label: "Rad etilgan", tone: "danger", icon: "x" },
  hidden: { label: "Yashirilgan", tone: "neutral", icon: "eye-off" },
  sold: { label: "Sotilgan", tone: "dark" },
  rented: { label: "Ijaraga berilgan", tone: "dark" },
};

export function StatusChip({ status, size, className }: { status: MyListingStatus; size?: "sm" | "md"; className?: string }) {
  const s = STATUS_META[status];
  return (
    <Badge tone={s.tone} size={size} icon={s.icon} className={className}>
      {s.label}
    </Badge>
  );
}
