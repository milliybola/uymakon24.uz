import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-soft" | "telegram" | "inverse";
export type ButtonSize = "sm" | "md" | "lg";

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** butun kenglikni egallaydi */
  block?: boolean;
  /** chapdagi ikonka */
  icon?: IconName;
  /** o‘ngdagi ikonka (masalan, "arrow-right") */
  iconRight?: IconName;
  /** faqat ikonkali kvadrat tugma; `aria-label` majburiy */
  iconOnly?: boolean;
  className?: string;
  children?: ReactNode;
};

/** Tugma klasslari: <a>, <Link>, <label> yoki <summary> ga tugma ko‘rinishini berish uchun. */
export function buttonClass({ variant = "primary", size = "md", block = false, iconOnly = false, className = "" }: Omit<Common, "icon" | "iconRight" | "children"> = {}) {
  return ["btn", `btn-${variant}`, size !== "md" && `btn-${size}`, block && "btn-block", iconOnly && "btn-icon", className].filter(Boolean).join(" ");
}

const iconSize = (size: ButtonSize = "md") => (size === "sm" ? "size-4" : "size-[1.125rem]");

function Inner({ icon, iconRight, size, loading, children }: Pick<Common, "icon" | "iconRight" | "size" | "children"> & { loading?: boolean }) {
  return (
    <>
      {loading ? <span className="spinner" aria-hidden="true" /> : icon && <Icon name={icon} className={iconSize(size)} />}
      {children}
      {iconRight && <Icon name={iconRight} className={iconSize(size)} />}
    </>
  );
}

type ButtonProps = Common & { loading?: boolean } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">;

/** `type` berilmasa "button" (forma yuborish uchun `type="submit"` yozing). */
export function Button({ variant, size, block, icon, iconRight, iconOnly, className, children, loading = false, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={buttonClass({ variant, size, block, iconOnly, className })} {...rest}>
      <Inner icon={icon} iconRight={iconRight} size={size} loading={loading}>
        {children}
      </Inner>
    </button>
  );
}

type LinkProps = Common & { href: string; scroll?: boolean; prefetch?: boolean } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "className" | "children" | "href">;

const isExternal = (href: string) => /^(https?:|tel:|mailto:|intent:)/.test(href);

/** Havola ko‘rinishidagi tugma. Ichki yo‘llar next/link, tashqi (http, tel:) oddiy <a>. */
export function ButtonLink({ variant, size, block, icon, iconRight, iconOnly, className, children, href, scroll, prefetch, ...rest }: LinkProps) {
  const cls = buttonClass({ variant, size, block, iconOnly, className });
  const inner = (
    <Inner icon={icon} iconRight={iconRight} size={size}>
      {children}
    </Inner>
  );
  if (isExternal(href)) {
    const ext = href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {};
    return (
      <a href={href} className={cls} {...ext} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} scroll={scroll} prefetch={prefetch} className={cls} {...rest}>
      {inner}
    </Link>
  );
}
