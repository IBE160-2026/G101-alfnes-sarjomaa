import { answer } from "@/lib/i18n/answer";
import { auth } from "@/lib/i18n/auth";
import { collect } from "@/lib/i18n/collect";
import { common } from "@/lib/i18n/common";
import { games } from "@/lib/i18n/games";
import { landing } from "@/lib/i18n/landing";
import { play } from "@/lib/i18n/play";
import { review } from "@/lib/i18n/review";

// One file per area, keys prefixed with the area ("play.miss"). A unit test checks that no
// two areas share a key, since the spread below would silently keep the last.
export const AREAS = {
  common,
  landing,
  auth,
  games,
  collect,
  answer,
  review,
  play,
};

export const nb = {
  ...common.nb,
  ...landing.nb,
  ...auth.nb,
  ...games.nb,
  ...collect.nb,
  ...answer.nb,
  ...review.nb,
  ...play.nb,
};

export const en: Record<keyof typeof nb, string> = {
  ...common.en,
  ...landing.en,
  ...auth.en,
  ...games.en,
  ...collect.en,
  ...answer.en,
  ...review.en,
  ...play.en,
};
