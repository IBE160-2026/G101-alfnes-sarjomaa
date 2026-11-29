// Play's input schemas (FR-23). The client checks each Team name with teamNameSchema;
// play.start checks the whole input again.
import { z } from "zod";
import { TEAM_NAME_MAX, TEAMS_MAX, TEAMS_MIN } from "@/lib/limits";

export const teamNameSchema = z
  .string()
  .trim()
  .min(1, "Laget trenger et navn.")
  .max(TEAM_NAME_MAX, `Navnet kan ha maks ${TEAM_NAME_MAX} tegn.`);

const TEAM_COUNT = "Velg to til fire lag.";

// Story 8.11: Score by the number who answered (count) or by their share (percent).
export const SCORING_MODES = ["count", "percent"] as const;
export type Scoring = (typeof SCORING_MODES)[number];
// What a Question set's Counts are out of: ProtoQA asked about 100 people per Question
// (its raw answer totals are 99 to 101), so its Counts already read as percentages.
export const QUESTION_SET_RESPONDENTS = 100;

export const startPlaySchema = z.object({
  gameId: z.string(),
  teams: z
    .array(teamNameSchema)
    .min(TEAMS_MIN, TEAM_COUNT)
    .max(TEAMS_MAX, TEAM_COUNT),
  scoring: z
    .enum(SCORING_MODES, "Velg hvordan poengene telles.")
    .default("count"),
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
