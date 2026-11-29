import type { Locale } from "@/lib/i18n";
import { BOARD_SIZE } from "@/lib/limits";

const options = {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Oslo",
} as const;
const DATE = {
  nb: new Intl.DateTimeFormat("nb-NO", options),
  en: new Intl.DateTimeFormat("en-GB", options),
};

// "22. november 2026" or "22 November 2026", always in Norwegian time whatever the server's zone.
export function formatDate(date: Date, locale: Locale = "nb"): string {
  return DATE[locale].format(date);
}

// Review's counts: one copy, so cards, headings and announcements always read alike.
export const people = (n: number) => (n === 1 ? "1 person" : `${n} personer`);
export const groups = (n: number) => (n === 1 ? "1 gruppe" : `${n} grupper`);
// A Count the Host set or added says so, since it is no longer a number of people (Story 8.10).
export const groupCount = (n: number, adjusted = false) =>
  adjusted ? `${n} (justert av deg)` : people(n);
// A place in an announcement; below the Board it says so, as the dashed card does.
export const place = (p: number) =>
  p > BOARD_SIZE
    ? `plass ${p}, under streken, vises ikke i spillet`
    : `plass ${p}`;
