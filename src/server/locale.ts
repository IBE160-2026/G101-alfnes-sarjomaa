import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, makeT, parseLocale, type Locale } from "@/lib/i18n";

// The one place the request's locale is read (Epic 10): the device's cookie, else
// Accept-Language. Server components call getT; client components use useT.
export async function getLocale(): Promise<Locale> {
  const [jar, list] = await Promise.all([cookies(), headers()]);
  return parseLocale(
    jar.get(LOCALE_COOKIE)?.value,
    list.get("accept-language"),
  );
}

export async function getT() {
  return makeT(await getLocale());
}
