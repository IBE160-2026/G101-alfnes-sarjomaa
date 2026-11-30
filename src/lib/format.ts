import type { Locale, T } from "@/lib/i18n";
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
export function formatDate(date: Date, locale: Locale): string {
  return DATE[locale].format(date);
}

// Review's counts: one copy, so cards, headings and announcements always read alike, in the
// language of the viewer's t.
export const people = (n: number, t: T) =>
  n === 1 ? t("review.personOne") : t("review.personOther", { n });
export const groups = (n: number, t: T) =>
  n === 1 ? t("review.groupOne") : t("review.groupOther", { n });
export const answers = (n: number, t: T) =>
  n === 1 ? t("review.answerOne") : t("review.answerOther", { n });
// A Count the Host set or added says so, since it is no longer a number of people (Story 8.10).
export const groupCount = (n: number, adjusted: boolean, t: T) =>
  adjusted ? t("review.adjusted", { n }) : people(n, t);
// A place in an announcement; below the Board it says so, as the dashed card does.
export const place = (n: number, t: T) =>
  t(n > BOARD_SIZE ? "review.placeBelow" : "review.place", { n });
