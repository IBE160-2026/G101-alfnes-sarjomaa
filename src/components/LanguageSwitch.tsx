"use client";

import { useTransition } from "react";
import { setLocale } from "@/app/locale-actions";
import { useLocale } from "@/components/LocaleProvider";

// Offers the other language, named in that language and marked with its lang, so it reads
// right to a screen reader and to someone who does not know the current one (Epic 10).
// A plain button, not a form, so a page's own form stays its only form.
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const other = useLocale() === "nb" ? "en" : "nb";
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      lang={other}
      aria-busy={pending || undefined}
      onClick={() => startTransition(() => setLocale(other))}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-3 text-body-sm hover:bg-surface-sunken ${className}`}
    >
      {other === "en" ? "English" : "Norsk"}
    </button>
  );
}
