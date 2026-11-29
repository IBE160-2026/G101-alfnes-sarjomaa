"use client";

import "@fontsource-variable/bricolage-grotesque";
import "./globals.css";
import { HostChrome } from "@/components/HostChrome";
import { LocaleProvider } from "@/components/LocaleProvider";
import { ServerError } from "@/components/ServerError";
import { LOCALE_COOKIE, parseLocale } from "@/lib/i18n";

// Replaces the root layout, so it brings its own document, styles and font.
// The root layout's locale is gone too, so the browser reads the cookie again.
export default function GlobalError({ retry }: { retry: () => void }) {
  const locale =
    typeof document === "undefined"
      ? "nb"
      : parseLocale(
          document.cookie.match(
            new RegExp(`(?:^|; )${LOCALE_COOKIE}=(\\w+)`),
          )?.[1],
          navigator.language,
        );
  return (
    <html lang={locale}>
      <body>
        <LocaleProvider locale={locale}>
          <HostChrome signedIn={false}>
            <ServerError retry={retry} />
          </HostChrome>
        </LocaleProvider>
      </body>
    </html>
  );
}
