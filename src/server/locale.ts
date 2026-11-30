import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, makeT, parseLocale, type Locale } from "@/lib/i18n";

// The one place the request's locale is read (Epic 10): the device's cookie, else Norwegian.
// Server components call getT; client components use useT.
export async function getLocale(): Promise<Locale> {
  return parseLocale((await cookies()).get(LOCALE_COOKIE)?.value);
}

export async function getT() {
  return makeT(await getLocale());
}
