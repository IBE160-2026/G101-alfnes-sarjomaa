"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { LOCALE_COOKIE } from "@/lib/i18n";

// Offers the other language, named in that language and marked with its lang, so it reads
// right to a screen reader and to someone who does not know the current one (Epic 10).
// A plain button, not a form, so a page's own form stays its only form. The cookie is not
// secret, so the browser writes it and a refresh re-renders the page with client state kept;
// no request can fail into the error boundary.
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const other = useLocale() === "nb" ? "en" : "nb";
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      lang={other}
      aria-busy={pending || undefined}
      onClick={() => {
        document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
        startTransition(() => router.refresh());
      }}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-3 text-body-sm hover:bg-surface-sunken ${className}`}
    >
      {other === "en" ? "English" : "Norsk"}
    </button>
  );
}
