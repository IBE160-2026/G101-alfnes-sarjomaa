import "@fontsource-variable/bricolage-grotesque";
import type { Metadata } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { LocaleProvider } from "@/components/LocaleProvider";
import { RouteFocus } from "@/components/RouteFocus";
import { getLocale } from "@/server/locale";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Toppsvar", template: "%s – Toppsvar" },
};

// The Latin file, preloaded, so the headline is not set in the fallback first and
// re-wrapped. Other scripts fall through to the fontsource faces imported above.
const bricolage = localFont({
  src: "../../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
    },
  ],
});

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={bricolage.variable}>
      <body>
        <LocaleProvider locale={locale}>
          <RouteFocus />
          {children}
        </LocaleProvider>
      </body>
    </html>
  );
}
