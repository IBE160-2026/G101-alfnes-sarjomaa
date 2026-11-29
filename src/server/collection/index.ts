import "server-only";
import { randomUUID } from "node:crypto";
import { and, count, countDistinct, eq, sql } from "drizzle-orm";
import { parseAnswerSet } from "@/lib/answer-set";
import { DomainError, MESSAGES, validate } from "@/lib/errors";
import { PERMITTED, type GameState } from "@/lib/game-state";
import {
  closeCollectionSchema,
  createInviteLinksSchema,
  LINK_NOT_ACTIVE,
  revokeInviteLinkSchema,
  TOKEN_PATTERN,
} from "@/lib/invite-link";
import { ANSWER_SETS_MAX, FEWER_THAN_3, SUBMISSIONS_MIN } from "@/lib/limits";
import { normalize } from "@/lib/normalize";
import { shuffle } from "@/lib/shuffle";
import { newToken, sha256 } from "@/lib/token";
import { withBoundary } from "@/server/boundary";
import { getDb, type Db, type Tx } from "@/server/db/client";
import { inviteLink, submission } from "@/server/db/schema";
import { vacuumCollectionTables } from "@/server/db/vacuum";
import { env } from "@/server/env";
import * as games from "@/server/games";
import * as grouping from "@/server/grouping";
import * as questions from "@/server/questions";

const BASE_URL = env.APP_BASE_URL.replace(/\/+$/, "");

// The full links exist only in this response (FR-5, FR-12): rows hold sha256(token),
// and nothing here logs a Token, hash or link. The first batch opens Collection.
// `shared` makes links that take one Answer set per device (Story 8.7).
export function createInviteLinks(
  hostId: string,
  input: unknown,
): Promise<{ links: string[] }> {
  return withBoundary("collection", "createInviteLinks", async () => {
    const { gameId, count, shared } = validate(createInviteLinksSchema, input);
    const db = await getDb();
    return db.transaction(async (tx) => {
      const { state } = await games.lockForMutation(tx, {
        hostId,
        gameId,
        states: PERMITTED.createInviteLinks,
      });
      if (state === "draft" && (await questions.count(tx, gameId)) === 0)
        throw new DomainError("QUESTIONS_REQUIRED");
      const links = await issueLinks(tx, gameId, count, shared);
      if (state === "draft")
        await games.transition(tx, gameId, "draft", "collecting");
      return { links };
    });
  });
}

// The one link-issuing path, replacements included: the cap check comes first (AD-8).
async function issueLinks(
  tx: Tx,
  gameId: string,
  count: number,
  shared: boolean,
): Promise<string[]> {
  await games.reserveInviteLinks(tx, gameId, count);
  const tokens = Array.from({ length: count }, newToken);
  await tx
    .insert(inviteLink)
    .values(
      tokens.map((token) => ({ tokenHash: sha256(token), gameId, shared })),
    );
  return tokens.map((token) => `${BASE_URL}/svar/${gameId}#${token}`);
}

// The Token of a pasted link of this Game, or null. The origin is not compared, since
// APP_BASE_URL may differ between localhost and a LAN IP, and one trailing slash and a
// query string (e.g. ?fbclid= added by a messenger) are ignored, as the link page does.
function tokenOf(link: string, gameId: string): string | null {
  const trimmed = link.trim();
  const hash = trimmed.lastIndexOf("#");
  if (hash < 0) return null;
  const token = trimmed.slice(hash + 1);
  return trimmed
    .slice(0, hash)
    .replace(/\/?(\?.*)?$/, "")
    .endsWith(`/svar/${gameId}`) && TOKEN_PATTERN.test(token)
    ? token
    : null;
}

// Owner lock, then cap, then link (AD-8), so a foreign Host gets NOT_FOUND whatever they
// paste (AD-5) and the cap refuses before anything changes. The replacement is of the
// revoked link's kind. Its Answer sets go by cascade, and no code looks at them: the
// response is the same whether none, one or many existed (FR-9, Story 8.7).
// Nothing here logs the pasted link, its Token or hash.
export function revokeInviteLink(
  hostId: string,
  input: unknown,
): Promise<{ link: string; shared: boolean }> {
  return withBoundary("collection", "revokeInviteLink", async () => {
    const { gameId, link: pasted } = validate(revokeInviteLinkSchema, input);
    const db = await getDb();
    return db.transaction(async (tx) => {
      await games.lockForMutation(tx, {
        hostId,
        gameId,
        states: PERMITTED.revokeInviteLink,
      });
      const token = tokenOf(pasted, gameId);
      const [deleted] = token
        ? await tx
            .delete(inviteLink)
            .where(
              and(
                eq(inviteLink.tokenHash, sha256(token)),
                eq(inviteLink.gameId, gameId),
              ),
            )
            .returning({ shared: inviteLink.shared })
        : [];
      const shared = deleted?.shared ?? false;
      const [link] = await issueLinks(tx, gameId, 1, shared);
      // Throwing rolls back the delete, the lock's touch and the reservation too.
      if (!deleted)
        throw new DomainError("LINK_UNKNOWN", { link: LINK_NOT_ACTIVE });
      return { link, shared };
    });
  });
}

// A read: no lock, no write, never updated_at. The exact count below three never leaves
// this function, so arrivals below three stay hidden. From three the count is exact
// whenever the Host reloads, which FR-8 accepts (FR-8, FR-12). `shared` says whether an
// active shared link exists, since the active links are then no ceiling (Story 8.7).
export function progress(
  hostId: string,
  gameId: string,
): Promise<{
  active: number;
  issued: number;
  shared: boolean;
  submissions: number | typeof FEWER_THAN_3;
}> {
  return withBoundary("collection", "progress", async () => {
    const { inviteLinksIssued: issued } = await games.getOwned(hostId, gameId);
    const [row] = await (
      await getDb()
    )
      .select({
        active: countDistinct(inviteLink.tokenHash),
        submitted: count(submission.id),
        shared: sql<boolean>`coalesce(bool_or(${inviteLink.shared}), false)`,
      })
      .from(inviteLink)
      .leftJoin(submission, eq(submission.tokenHash, inviteLink.tokenHash))
      .where(eq(inviteLink.gameId, gameId));
    return {
      active: row.active,
      issued,
      shared: row.shared,
      submissions:
        row.submitted < SUBMISSIONS_MIN ? FEWER_THAN_3 : row.submitted,
    };
  });
}

// The link page's server shell decides only this, from the Game in the URL (AD-7).
export function linkStatus(
  gameId: string,
): Promise<"unknown" | "closed" | "open"> {
  return withBoundary("collection", "linkStatus", async () => {
    const found = await games.find(gameId);
    if (!found) return "unknown";
    return PERMITTED.openInviteLink.includes(found.state) ? "open" : "closed";
  });
}

// The lookup both link entry points share (AD-7). The state is checked before the Token,
// because close deletes every link and a closed Game must still say closed.
// Unknown, foreign, revoked and malformed Tokens are one LINK_UNKNOWN.
async function resolveLink(
  gameId: unknown,
  token: unknown,
  states: readonly GameState[],
) {
  if (typeof gameId !== "string") throw new DomainError("LINK_UNKNOWN");
  const found = await games.find(gameId);
  if (!found) throw new DomainError("LINK_UNKNOWN");
  if (!states.includes(found.state)) throw new DomainError("COLLECTION_CLOSED");
  if (typeof token !== "string" || !TOKEN_PATTERN.test(token))
    throw new DomainError("LINK_UNKNOWN");
  const tokenHash = sha256(token);
  if (!(await findLink(await getDb(), tokenHash, gameId)))
    throw new DomainError("LINK_UNKNOWN");
  return { gameId, title: found.title, tokenHash };
}

async function findLink(
  db: Db | Tx,
  tokenHash: string,
  gameId: string,
): Promise<{ shared: boolean } | undefined> {
  const [row] = await db
    .select({ shared: inviteLink.shared })
    .from(inviteLink)
    .where(
      and(eq(inviteLink.tokenHash, tokenHash), eq(inviteLink.gameId, gameId)),
    );
  return row;
}

// A read: no lock, no write, never updated_at. The saved set comes back only for the
// matching edit secret (AD-8); a wrong, missing or malformed one gets exactly what an
// unused link gets, with no answers key (FR-7, FR-12).
export function openInviteLink(
  gameId: unknown,
  token: unknown,
  editSecret?: unknown,
): Promise<{
  title: string;
  questions: questions.Question[];
  answers?: Record<string, string[]>;
}> {
  return withBoundary("collection", "openInviteLink", async () => {
    const link = await resolveLink(gameId, token, PERMITTED.openInviteLink);
    const view = {
      title: link.title,
      questions: await questions.ofGame(link.gameId),
    };
    if (typeof editSecret !== "string" || !TOKEN_PATTERN.test(editSecret))
      return view;
    const [saved] = await (
      await getDb()
    )
      .select({ answers: submission.answers })
      .from(submission)
      .where(
        and(
          eq(submission.tokenHash, link.tokenHash),
          eq(submission.editSecretHash, sha256(editSecret)),
        ),
      );
    return saved ? { ...view, answers: saved.answers } : view;
  });
}

// Stores or replaces an Answer set (AD-8). A personal link has one set, which any submit
// replaces; on a shared link the edit secret picks this device's set, and without a match
// the submit adds one (Story 8.7). Only a new set counts against ANSWER_SETS_MAX. The
// lock has no hostId, so no Host-visible value changes, game.updated_at included, and it
// serialises the update-then-insert below. Nothing is written on any failure.
export function submit(
  gameId: unknown,
  token: unknown,
  input: unknown,
): Promise<void> {
  return withBoundary("collection", "submit", async () => {
    const link = await resolveLink(gameId, token, PERMITTED.submitAnswers);
    const { editSecret, answers: rawAnswers } =
      typeof input === "object" && input !== null
        ? (input as { editSecret?: unknown; answers?: unknown })
        : {};
    if (typeof editSecret !== "string" || !TOKEN_PATTERN.test(editSecret))
      throw new DomainError("INVALID_INPUT", {
        editSecret: MESSAGES.INVALID_INPUT,
      });
    // Outside the transaction: Questions are frozen after draft, and a getDb() query
    // inside a PGlite transaction deadlocks.
    const ids = (await questions.ofGame(link.gameId)).map((q) => q.id);
    const answers = parseAnswerSet(rawAnswers, ids);
    const db = await getDb();
    await db.transaction(async (tx) => {
      try {
        await games.lockForMutation(tx, {
          gameId: link.gameId,
          states: PERMITTED.submitAnswers,
        });
      } catch (error) {
        if (error instanceof DomainError && error.code === "NOT_FOUND")
          throw new DomainError("LINK_UNKNOWN");
        if (error instanceof DomainError && error.code === "WRONG_STATE")
          throw new DomainError("COLLECTION_CLOSED");
        throw error;
      }
      const found = await findLink(tx, link.tokenHash, link.gameId);
      if (!found) throw new DomainError("LINK_UNKNOWN");
      const editSecretHash = sha256(editSecret);
      const updated = await tx
        .update(submission)
        .set({ answers, editSecretHash })
        .where(
          found.shared
            ? and(
                eq(submission.tokenHash, link.tokenHash),
                eq(submission.editSecretHash, editSecretHash),
              )
            : eq(submission.tokenHash, link.tokenHash),
        )
        .returning({ id: submission.id });
      if (updated.length > 0) return;
      const [{ sets }] = await tx
        .select({ sets: count() })
        .from(submission)
        .innerJoin(inviteLink, eq(inviteLink.tokenHash, submission.tokenHash))
        .where(eq(inviteLink.gameId, link.gameId));
      if (sets >= ANSWER_SETS_MAX)
        throw new DomainError("ANSWER_SET_CAP_REACHED");
      await tx
        .insert(submission)
        .values({ tokenHash: link.tokenHash, answers, editSecretHash });
    });
  });
}

// The single anonymisation step (AD-9, FR-10, FR-13): one transaction turns every Answer
// set into keyless answer rows with a fresh Contributor key per set and Question, shuffled
// across the whole Game, and deletes every link (submissions cascade). Question IDs come
// from the sets' keys, since questions.ofGame is a getDb() read that would deadlock here.
// The set order of the SELECT never reaches `answer`: only the shuffled array is inserted.
export function close(hostId: string, input: unknown): Promise<void> {
  return withBoundary("collection", "close", async () => {
    const { gameId } = validate(closeCollectionSchema, input);
    const db = await getDb();
    await db.transaction(async (tx) => {
      await games.lockForMutation(tx, {
        hostId,
        gameId,
        states: PERMITTED.closeCollection,
      });
      const sets = await tx
        .select({ answers: submission.answers })
        .from(submission)
        .innerJoin(inviteLink, eq(inviteLink.tokenHash, submission.tokenHash))
        .where(eq(inviteLink.gameId, gameId));
      if (sets.length < SUBMISSIONS_MIN)
        throw new DomainError("TOO_FEW_ANSWER_SETS");
      const rows = sets.flatMap(({ answers }) =>
        Object.entries(answers).flatMap(([questionId, texts]) => {
          const contributorKey = randomUUID();
          return texts.map((text, i) => ({
            questionId,
            contributorKey,
            rank: i + 1,
            text,
            normalizedText: normalize(text),
          }));
        }),
      );
      await grouping.insertAnswers(tx, shuffle(rows));
      await tx.delete(inviteLink).where(eq(inviteLink.gameId, gameId));
      await games.transition(tx, gameId, "collecting", "grouping");
    });
    await vacuumCollectionTables("collection");
  });
}
