import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

import { Icon } from "./Icon";

/** Xato matni: qizil, ikonka bilan. Bo‘sh bo‘lsa hech narsa chiqmaydi. */
export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p id={id} className="field-error" role="alert">
      <Icon name="alert" className="mt-px size-4" />
      <span>{children}</span>
    </p>
  );
}

type FieldProps = {
  label: ReactNode;
  /** boshqaruv elementining id’si (label shunga bog‘lanadi). Guruh (`as="fieldset"`) uchun kerak emas. */
  htmlFor?: string;
  hint?: ReactNode;
  error?: ReactNode;
  /** "ixtiyoriy" belgisi (majburiy maydonlar belgilanmaydi, ixtiyoriylari belgilanadi) */
  optional?: boolean;
  /** radio/checkbox/chip guruhi uchun fieldset + legend */
  as?: "div" | "fieldset";
  className?: string;
  children: ReactNode;
};

/**
 * Maydon o‘rami: label → boshqaruv → izoh/xato.
 * Xato bo‘lsa boshqaruvga `aria-invalid` va `aria-describedby={`${id}-err`}` bering.
 */
export function Field({ label, htmlFor, hint, error, optional = false, as = "div", className = "", children }: FieldProps) {
  const opt = optional && <span className="ml-1 font-normal text-ink-3">(ixtiyoriy)</span>;
  const foot = (
    <>
      {hint && !error && (
        <p id={htmlFor && `${htmlFor}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      <FieldError id={htmlFor && `${htmlFor}-err`}>{error}</FieldError>
    </>
  );
  if (as === "fieldset") {
    return (
      <fieldset className={`min-w-0 ${className}`}>
        <legend className="field-label">
          {label}
          {opt}
        </legend>
        {children}
        {foot}
      </fieldset>
    );
  }
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={htmlFor} className="field-label">
        {label}
        {opt}
      </label>
      {children}
      {foot}
    </div>
  );
}

type Invalid = { invalid?: boolean };
const aria = (id: string | undefined, invalid: boolean | undefined) => (invalid ? { "aria-invalid": true, "aria-describedby": id ? `${id}-err` : undefined } : {});

export function Input({ invalid, className = "", ...rest }: InputHTMLAttributes<HTMLInputElement> & Invalid) {
  return <input className={`input ${className}`} {...aria(rest.id, invalid)} {...rest} />;
}

export function Textarea({ invalid, className = "", rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) {
  return <textarea rows={rows} className={`input ${className}`} {...aria(rest.id, invalid)} {...rest} />;
}

export function Select({ invalid, className = "", children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & Invalid) {
  return (
    <select className={`input ${className}`} {...aria(rest.id, invalid)} {...rest}>
      {children}
    </select>
  );
}

/** Belgilash katagi matni bilan (butun qator bosiladi, balandligi 44px) */
export function Checkbox({ children, className = "", ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { children: ReactNode }) {
  return (
    <label className={`flex min-h-11 items-center gap-2.5 text-[0.9375rem] font-medium ${className}`}>
      <input type="checkbox" className="check" {...rest} />
      <span>{children}</span>
    </label>
  );
}

/**
 * Tanlov katagi: ko‘rinmas radio/checkbox ustiga qurilgan "chip". Server komponentda va formalarda ishlaydi.
 * Holat JS bilan boshqarilsa, o‘rniga `<button className="choice" aria-pressed={on}>` ishlating.
 */
export function Choice({ type = "radio", children, className = "", ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { type?: "radio" | "checkbox"; children: ReactNode }) {
  return (
    <label className={`choice ${className}`}>
      <input type={type} className="sr-only" {...rest} />
      {children}
    </label>
  );
}
