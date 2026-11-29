import "server-only";
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { GAME_STATES } from "@/lib/game-state";
import { SCORING_MODES } from "@/lib/play";
import {
  ANSWERS_PER_QUESTION_MAX,
  BOARD_SIZE,
  TEAM_NAME_MAX,
  TEAMS_MAX,
} from "@/lib/limits";

const utc = { withTimezone: true, mode: "date" } as const;

export const host = pgTable(
  "host",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    failedLogins: integer("failed_logins").notNull().default(0),
    lockedUntil: timestamp("locked_until", utc),
    createdAt: timestamp("created_at", utc).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("host_email_lower_key").on(sql`lower(${t.email})`)],
);

export const session = pgTable("session", {
  tokenHash: text("token_hash").primaryKey(),
  hostId: uuid("host_id")
    .notNull()
    .references(() => host.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", utc).notNull(),
});

export const gameState = pgEnum("game_state", GAME_STATES);
// Story 8.11: a slot is worth its Count, or the percentage of the Question's respondents.
export const scoringMode = pgEnum("scoring_mode", SCORING_MODES);

export const game = pgTable("game", {
  id: uuid("id").primaryKey().defaultRandom(),
  hostId: uuid("host_id")
    .notNull()
    .references(() => host.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  state: gameState("state").notNull().default("draft"),
  createdAt: timestamp("created_at", utc).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", utc).notNull().defaultNow(),
  playedAt: timestamp("played_at", utc),
  // Every Invite link ever created, revoked ones included (the cap counts these).
  inviteLinksIssued: integer("invite_links_issued").notNull().default(0),
  // Set to now + 180 s when Collection closes; the Grouping runner extends it (AD-12).
  groupingLeaseUntil: timestamp("grouping_lease_until", utc),
  // FR-33: the Question set the Game was made from; null means the Host wrote the Questions.
  questionSet: text("question_set"),
  // Chosen on Team setup and saved when play starts (Story 8.11).
  scoring: scoringMode("scoring").notNull().default("count"),
});

// Content-free usage counters, one row per Game, created by the first bump (AD-18).
// Written only by games.bumpCounters.
export const gameCounter = pgTable("game_counter", {
  gameId: uuid("game_id")
    .primaryKey()
    .references(() => game.id, { onDelete: "cascade" }),
  judgeGroupsProposed: integer("judge_groups_proposed").notNull().default(0),
  groupsMerged: integer("groups_merged").notNull().default(0),
  answersMoved: integer("answers_moved").notNull().default(0),
  groupsCreated: integer("groups_created").notNull().default(0),
  groupsRenamed: integer("groups_renamed").notNull().default(0),
  groupsDiscarded: integer("groups_discarded").notNull().default(0),
  groupsRestored: integer("groups_restored").notNull().default(0),
  judgeCalls: integer("judge_calls").notNull().default(0),
  questionsFellBack: integer("questions_fell_back").notNull().default(0),
});

export const question = pgTable(
  "question",
  {
    id: uuid("id").primaryKey(),
    gameId: uuid("game_id")
      .notNull()
      .references(() => game.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    text: text("text").notNull(),
    // Set by "Marker som gjennomgått", cleared by any edit of the Question's Groups (FR-20, FR-21).
    reviewed: boolean("reviewed").notNull().default(false),
  },
  (t) => [uniqueIndex("question_game_position_key").on(t.gameId, t.position)],
);

// Only the hash and its kind: no ordinal, label or timestamp, so no link is told apart
// from another of its kind (FR-12). `shared` takes one Answer set per device (Story 8.7).
export const inviteLink = pgTable("invite_link", {
  tokenHash: text("token_hash").primaryKey(),
  gameId: uuid("game_id")
    .notNull()
    .references(() => game.id, { onDelete: "cascade" }),
  shared: boolean("shared").notNull().default(false),
});

// Answer sets, gone with their link: at most one per personal link (collection.submit keeps
// that under the Game lock), one per device on a shared link. A random id and no timestamp,
// ordinal or other column, so nothing tells when or in which order a set arrived (FR-12, AD-8).
export const submission = pgTable(
  "submission",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    tokenHash: text("token_hash")
      .notNull()
      .references(() => inviteLink.tokenHash, { onDelete: "cascade" }),
    answers: jsonb("answers").$type<Record<string, string[]>>().notNull(),
    editSecretHash: text("edit_secret_hash").notNull(),
  },
  // Serves the device lookup, the delete cascade from invite_link and the joins by link.
  (t) => [
    uniqueIndex("submission_token_hash_edit_secret_hash_key").on(
      t.tokenHash,
      t.editSecretHash,
    ),
  ],
);

export const groupOrigin = pgEnum("group_origin", [
  "judge",
  "fallback",
  "host",
]);
export const groupingSource = pgEnum("grouping_source", [
  "judge",
  "replay",
  "fallback",
]);
// The six FallbackReason codes of src/server/judge/core.ts (AD-12).
export const fallbackReason = pgEnum("fallback_reason", [
  "NO_KEY",
  "NO_STORED_RULING",
  "TIMEOUT",
  "ERROR",
  "REFUSAL",
  "INVALID_OUTPUT",
]);

// Written only by the grouping module. Client UUIDv4 ids and no timestamp, serial or
// identity, so nothing shows when a Group was made (AD-10).
export const answerGroup = pgTable(
  "answer_group",
  {
    id: uuid("id").primaryKey(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    origin: groupOrigin("origin").notNull(),
    // Review edits of this Group (Epic 5); the usage report reads it (AD-18).
    editCount: integer("edit_count").notNull().default(0),
    // The Host's rename; null means the default label (AD-11).
    customLabel: text("custom_label"),
    discarded: boolean("discarded").notNull().default(false),
    // The Host's adjustment of the shown Count (Story 8.10): effective Count = distinct
    // Contributor keys + extra. A number only, tied to no Answer set (AD-10).
    extra: integer("extra").notNull().default(0),
  },
  // Serves the delete cascade from question and the Review reads by Question.
  (t) => [index("answer_group_question_id_idx").on(t.questionId)],
);

// One per Question once the Judge or the fallback has grouped it (AD-12, AD-14).
export const groupingResult = pgTable("grouping_result", {
  questionId: uuid("question_id")
    .primaryKey()
    .references(() => question.id, { onDelete: "cascade" }),
  source: groupingSource("source").notNull(),
  promptVersion: text("prompt_version").notNull(),
  normalizeVersion: integer("normalize_version").notNull(),
  modelId: text("model_id").notNull(),
  judgeCalls: integer("judge_calls").notNull(),
  uncoveredItems: integer("uncovered_items").notNull(),
  fellBack: boolean("fell_back").notNull(),
  fallbackReason: fallbackReason("fallback_reason"),
});

// Written only by the grouping module; rows go in shuffled at close (AD-9, AD-10). No
// serial, identity, time-ordered id, timestamp or ordinal, so nothing shows arrival (FR-13).
export const answer = pgTable(
  "answer",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    // Both nullable: review.confirmBoard clears them for the Game (AD-10).
    contributorKey: uuid("contributor_key"),
    rank: integer("rank"),
    text: text("text").notNull(),
    normalizedText: text("normalized_text").notNull(),
    // Set by Grouping (AD-12); null until then.
    groupId: uuid("group_id").references(() => answerGroup.id, {
      onDelete: "cascade",
    }),
  },
  (t) => [
    // Without these, each cascaded delete of a Group or Question scans every Answer.
    index("answer_question_id_idx").on(t.questionId),
    index("answer_group_id_idx").on(t.groupId),
    check(
      "answer_rank_range",
      sql`${t.rank} between 1 and ${sql.raw(String(ANSWERS_PER_QUESTION_MAX))}`,
    ),
  ],
);

// The locked Board, written once by review.confirmBoard; play reads only this (AD-15).
// Label and Count are frozen; group_id only tells the usage report which Groups made it.
export const boardSlot = pgTable(
  "board_slot",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionId: uuid("question_id")
      .notNull()
      .references(() => question.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    label: text("label").notNull(),
    count: integer("count").notNull(),
    // Story 8.11: Answer sets that answered the slot's Question, frozen with the Count at
    // the lock (100 for a Question set); a count only. Null on a Board locked before it.
    respondents: integer("respondents"),
    groupId: uuid("group_id").references(() => answerGroup.id, {
      onDelete: "set null",
    }),
  },
  (t) => [
    uniqueIndex("board_slot_question_position_key").on(
      t.questionId,
      t.position,
    ),
    // A Group is on at most one slot; the index serves SET NULL and the report's join.
    uniqueIndex("board_slot_group_id_key").on(t.groupId),
    check(
      "board_slot_position_range",
      sql`${t.position} between 1 and ${sql.raw(String(BOARD_SIZE))}`,
    ),
  ],
);

// Written only by the play module (AD-16). Names are frozen at start: no rename or reorder.
export const team = pgTable(
  "team",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gameId: uuid("game_id")
      .notNull()
      .references(() => game.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull(),
  },
  (t) => [
    uniqueIndex("team_game_position_key").on(t.gameId, t.position),
    check(
      "team_position_range",
      sql`${t.position} between 1 and ${sql.raw(String(TEAMS_MAX))}`,
    ),
    check(
      "team_name_length",
      sql`char_length(${t.name}) between 1 and ${sql.raw(String(TEAM_NAME_MAX))}`,
    ),
  ],
);

// One row per playing or played Game: where play stands, so it survives a reload (AD-16).
export const playState = pgTable("play_state", {
  gameId: uuid("game_id")
    .primaryKey()
    .references(() => game.id, { onDelete: "cascade" }),
  currentQuestionId: uuid("current_question_id")
    .notNull()
    .references(() => question.id, { onDelete: "cascade" }),
  currentTeamId: uuid("current_team_id")
    .notNull()
    .references(() => team.id, { onDelete: "cascade" }),
});

// One row per revealed Board slot (AD-16). A null team_id is an unscored Reveal; Score is
// never stored, only summed from board_slot.count over a Team's Reveals (AD-11).
export const reveal = pgTable(
  "reveal",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gameId: uuid("game_id")
      .notNull()
      .references(() => game.id, { onDelete: "cascade" }),
    boardSlotId: uuid("board_slot_id")
      .notNull()
      .references(() => boardSlot.id, { onDelete: "cascade" }),
    teamId: uuid("team_id").references(() => team.id, { onDelete: "cascade" }),
    seq: integer("seq").notNull(),
  },
  (t) => [
    uniqueIndex("reveal_board_slot_id_key").on(t.boardSlotId),
    uniqueIndex("reveal_game_seq_key").on(t.gameId, t.seq),
  ],
);
