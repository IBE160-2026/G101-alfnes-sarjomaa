// Play's input schemas (FR-23). The client checks each Team name with teamNameSchema;
// play.start checks the whole input again.
import { z } from "zod";
import type { T } from "@/lib/i18n";
import { nb } from "@/lib/i18n/messages";
import { TEAM_NAME_MAX, TEAMS_MAX, TEAMS_MIN } from "@/lib/limits";

export const teamNameSchema = z
  .string()
  .trim()
  .min(1, nb["play.teamNameRequired"])
  .max(TEAM_NAME_MAX, nb["play.teamNameMax"]);

const TEAM_COUNT = nb["play.teamCount"];

// Story 8.11: Score by the number who answered (count) or by their share (percent).
export const SCORING_MODES = ["count", "percent"] as const;
export type Scoring = (typeof SCORING_MODES)[number];
// What a Question set's Counts are out of: ProtoQA asked about 100 people per Question
// (its raw answer totals are 99 to 101), so its Counts already read as percentages.
export const QUESTION_SET_RESPONDENTS = 100;

// "3 poeng" / "1 point": Norwegian has no plural here, so the keys differ by the number.
export const points = (t: T, n: number) =>
  n === 1 ? t("play.pointOne") : t("play.pointsOther", { n });

// The words after a number that is shown on its own, for a screen reader (" poeng").
// shortcut: assumes the number leads the text in every language, change it if one puts it last.
export const pointsSuffix = (t: T, n: number) =>
  points(t, n).slice(String(n).length);

export const startPlaySchema = z.object({
  gameId: z.string(),
  teams: z
    .array(teamNameSchema)
    .min(TEAMS_MIN, TEAM_COUNT)
    .max(TEAMS_MAX, TEAM_COUNT),
  scoring: z.enum(SCORING_MODES, nb["play.scoringRequired"]).default("count"),
});

// AD-16: the Team comes from play_state under the Game lock, never from the client.
export const revealSchema = z.object({
  gameId: z.string(),
  boardSlotId: z.string(),
  scored: z.boolean(),
});

// Next Team acts on the Game's saved play state; the Game is all it takes.
export const playGameSchema = z.object({ gameId: z.string() });

// The Reveal the Host's screen shows as the last: a stale tab must never undo another.
export const undoSchema = z.object({
  gameId: z.string(),
  boardSlotId: z.string(),
});

// The Question the Host's screen shows: a stale tab or a double press must never skip
// a Question or end the Game (WRONG_QUESTION).
export const nextQuestionSchema = z.object({
  gameId: z.string(),
  position: z.number().int(),
});

// AD-17: the same-origin channel a play page posts "changed" (after a saved move) and
// "bom" on; the TV page answers by re-reading saved state, so no state travels on it.
export const playChannel = (gameId: string) => `toppsvar-spill-${gameId}`;
export type PlayMessage = "changed" | "bom";
