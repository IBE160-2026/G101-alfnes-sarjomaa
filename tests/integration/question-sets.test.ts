import { randomUUID } from "node:crypto";
import { prerenderToNodeStream } from "react-dom/static";
import { asc, eq, inArray } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  closeCollection,
  confirmBoard,
  createInviteLinks,
  markReviewed,
  mergeGroups,
  revealSlot,
  saveQuestion,
  startPlay,
} from "@/app/spill/[id]/actions";
import TvPage from "@/app/spill/[id]/tv/page";
import { createGame } from "@/app/spill/actions";
import { en, nb } from "@/lib/i18n/messages";
import { DomainError } from "@/lib/errors";
import { QUESTION_SETS, QUESTION_SETS_BY_LOCALE } from "@/lib/question-sets";
import { boardCut, rankGroups } from "@/lib/ranking";
import * as auth from "@/server/auth";
import { getDb } from "@/server/db/client";
import { boardSlot, game, question } from "@/server/db/schema";
import * as play from "@/server/play";
import * as review from "@/server/review";
import { cookieJar, run } from "./next-mocks";

vi.mock("next/headers", () =>
  import("./next-mocks").then((m) => m.nextHeaders),
);
vi.mock("next/navigation", () =>
  import("./next-mocks").then((m) => m.nextNavigation()),
);
vi.mock("next/cache", () => import("./next-mocks").then((m) => m.nextCache));

const COOKIE = "toppsvar_session";
const tokens: Record<"A" | "B", string> = { A: "", B: "" };
const hosts: Record<"A" | "B", string> = { A: "", B: "" };
const home = QUESTION_SETS.find((s) => s.id === "hjemme")!;

const as = (who: "A" | "B") => cookieJar.store.set(COOKIE, tokens[who]);
const gameCount = async () =>
  (await (await getDb()).select().from(game)).length;

beforeAll(async () => {
  for (const who of ["A", "B"] as const) {
    cookieJar.store.clear();
    await auth.register({
      email: `sett-${who}@example.test`,
      password: "riktig-passord-123",
      registrationCode: "",
    });
    tokens[who] = cookieJar.store.get(COOKIE)!;
    hosts[who] = (await auth.requireHost()).hostId;
  }
});
beforeEach(() => cookieJar.store.clear());

async function createFromSet(): Promise<string> {
  as("A");
  const result = (await run(createGame, {
    title: "Fredag",
    questionSet: "hjemme",
  })) as { redirect: string };
  expect(result.redirect).toMatch(/^\/spill\/[0-9a-f-]{36}$/);
  return result.redirect.slice("/spill/".length);
}

describe("createGame with a Question set", () => {
  it("FR-33 (AC1): creates the Game in ready with the set id, its five Questions at positions 1..5, and redirects to it", async () => {
    const id = await createFromSet();
    const [row] = await (
      await getDb()
    )
      .select()
      .from(game)
      .where(eq(game.id, id));
    expect(row).toMatchObject({
      hostId: hosts.A,
      title: "Fredag",
      state: "ready",
      questionSet: "hjemme",
    });
    expect(row.updatedAt).toEqual(row.createdAt);
    const qs = await (
      await getDb()
    )
      .select({ position: question.position, text: question.text })
      .from(question)
      .where(eq(question.gameId, id))
      .orderBy(asc(question.position));
    expect(qs).toEqual(
      home.questions.map((q, i) => ({ position: i + 1, text: q.text })),
    );
  });

  it("FR-33, NFR-7 (Story 10.1, AC6): a Host whose locale is English gets the set's English Questions and labels, with the same Counts, stored in the Game", async () => {
    as("A");
    cookieJar.store.set("locale", "en");
    const { redirect } = (await run(createGame, {
      title: "Friday",
      questionSet: "hjemme",
    })) as { redirect: string };
    const id = redirect.slice("/spill/".length);
    const db = await getDb();
    const englishHome = QUESTION_SETS_BY_LOCALE.en.find(
      (s) => s.id === "hjemme",
    )!;
    const slots = await review.getBoard(db, id);
    const first = englishHome.questions[0];
    expect(
      (
        await db
          .select({ text: question.text })
          .from(question)
          .where(eq(question.gameId, id))
          .orderBy(asc(question.position))
      ).map((q) => q.text),
    ).toEqual(englishHome.questions.map((q) => q.text));
    expect(
      new Set(slots.slice(0, first.groups.length).map((s) => s.label)),
    ).toEqual(new Set(first.groups.map((g) => g.label)));
    expect(slots.map((s) => s.count).sort()).toEqual(
      home.questions.flatMap((q) => q.groups.map((g) => g.count)).sort(),
    );
  });

  it("FR-33, NFR-7 (Story 10.1): the TV credit follows the Game's language: a Norwegian set says translated, also to an English viewer, and an English set does not, also to a Norwegian one", async () => {
    const tvText = async (gameId: string) => {
      const { prelude } = await prerenderToNodeStream(
        await TvPage({
          params: Promise.resolve({ id: gameId }),
          searchParams: Promise.resolve({}),
        }),
      );
      let html = "";
      for await (const chunk of prelude) html += chunk;
      return html;
    };
    const norwegian = await createFromSet();
    await startPlay({ gameId: norwegian, teams: ["Lag 1", "Lag 2"] });
    cookieJar.store.set("locale", "en");
    expect(await tvText(norwegian)).toContain(en["games.setCredit"]);

    const { redirect } = (await run(createGame, {
      title: "Friday",
      questionSet: "hjemme",
    })) as { redirect: string };
    const english = redirect.slice("/spill/".length);
    await startPlay({ gameId: english, teams: ["A", "B"] });
    cookieJar.store.delete("locale");
    expect(await tvText(english)).toContain(nb["games.setCreditEn"]);
  });

  it("FR-33 (AC2), AD-15: review.getBoard returns each Question's slots as the data's Groups in rankGroups order, with Counts unchanged and no group_id", async () => {
    const id = await createFromSet();
    const db = await getDb();
    const slots = await review.getBoard(db, id);
    const expected = home.questions.flatMap((q) =>
      boardCut(
        rankGroups(
          q.groups.map((g) => ({
            groupId: g.cluster,
            count: g.count,
            rank1Count: 0,
            labelCandidates: [],
            customLabel: g.label,
            discarded: false,
          })),
        ),
      ).board.map((g, i) => ({
        text: q.text,
        position: i + 1,
        label: g.label,
        count: g.count,
      })),
    );
    const texts = new Map(
      (
        await db
          .select({ id: question.id, text: question.text })
          .from(question)
          .where(eq(question.gameId, id))
      ).map((q) => [q.id, q.text]),
    );
    expect(
      slots.map((s) => ({
        text: texts.get(s.questionId),
        position: s.position,
        label: s.label,
        count: s.count,
      })),
    ).toEqual(expected);
    // Pinned, not recomputed: equal Counts are ordered by the nb label, not by the file.
    const r2q12 = home.questions.find((q) => q.sourceId === "r2q12")!.text;
    expect(
      slots
        .filter((s) => texts.get(s.questionId) === r2q12)
        .map((s) => [s.label, s.count]),
    ).toEqual([
      ["Basseng eller vanntank", 19],
      ["Hageutstyr og trær", 19],
      ["Garasje og bil", 11],
      ["Hund og hundehus", 11],
      ["Møbler og peis", 11],
      ["Trampoline eller huske", 7],
      ["Grill", 4],
      ["Tomt eller tak", 4],
    ]);
    const rows = await db
      .select({ groupId: boardSlot.groupId })
      .from(boardSlot)
      .where(inArray(boardSlot.questionId, [...texts.keys()]));
    expect(rows).toHaveLength(slots.length);
    expect(rows.every((r) => r.groupId === null)).toBe(true);
  });

  it("FR-2: the default select value (empty) still makes a draft with no set", async () => {
    as("A");
    const result = (await run(createGame, {
      title: "Egne",
      questionSet: "",
    })) as { redirect: string };
    const [row] = await (
      await getDb()
    )
      .select()
      .from(game)
      .where(eq(game.id, result.redirect.slice("/spill/".length)));
    expect(row).toMatchObject({ state: "draft", questionSet: null });
  });

  it("FR-33: an unknown set id returns its field error and creates no Game", async () => {
    as("A");
    const before = await gameCount();
    expect(
      await run(createGame, { title: "Fredag", questionSet: "finnes-ikke" }),
    ).toEqual({
      ok: false,
      code: "INVALID_INPUT",
      message: "Sjekk feltene som er merket, og prøv igjen.",
      fieldErrors: { questionSet: "Velg et sett fra lista." },
    });
    expect(await gameCount()).toBe(before);
  });

  it("FR-33, FR-2: an empty title with a set returns the title error and creates no Game", async () => {
    as("A");
    const before = await gameCount();
    expect(
      await run(createGame, { title: " ", questionSet: "hjemme" }),
    ).toEqual({
      ok: false,
      code: "INVALID_INPUT",
      message: "Sjekk feltene som er merket, og prøv igjen.",
      fieldErrors: { title: "Navnet må ha 1–80 tegn." },
    });
    expect(await gameCount()).toBe(before);
  });
});

describe("a Game from a Question set", () => {
  it("FR-33 (AC1), AD-4: Questions, links, close, Review and confirm are refused with WRONG_STATE", async () => {
    const gameId = await createFromSet();
    const refused = { ok: false, code: "WRONG_STATE" };
    expect(
      await saveQuestion({ gameId, questionId: randomUUID(), text: "Ny?" }),
    ).toMatchObject(refused);
    expect(await createInviteLinks({ gameId, count: 3 })).toMatchObject(
      refused,
    );
    expect(await closeCollection({ gameId })).toMatchObject(refused);
    expect(
      await mergeGroups({ gameId, groupIds: [randomUUID(), randomUUID()] }),
    ).toMatchObject(refused);
    expect(
      await markReviewed({
        gameId,
        questionId: randomUUID(),
        reviewed: true,
      }),
    ).toMatchObject(refused);
    expect(await confirmBoard({ gameId })).toMatchObject(refused);
    const error = await review.load(hosts.A, gameId).catch((e: unknown) => e);
    expect((error as DomainError).code).toBe("WRONG_STATE");
  });

  it("FR-33 (AC1, AC2): Team setup starts play, and revealing slot 1 scores the data's top Group", async () => {
    const gameId = await createFromSet();
    expect(await startPlay({ gameId, teams: ["Lag 1", "Lag 2"] })).toEqual({
      ok: true,
      data: undefined,
    });
    const view = await play.load(hosts.A, gameId);
    expect(view.question.text).toBe(home.questions[0].text);
    expect(
      await revealSlot({ gameId, boardSlotId: view.board[0].id, scored: true }),
    ).toMatchObject({
      ok: true,
      data: {
        label: home.questions[0].groups[0].label,
        count: home.questions[0].groups[0].count,
      },
    });
    const after = await play.load(hosts.A, gameId);
    expect(after.teams[0].score).toBe(home.questions[0].groups[0].count);
  });

  it("Story 8.11 (AC4): every slot of a set Game has 100 respondents, so in percent mode a slot is worth its Count", async () => {
    const gameId = await createFromSet();
    const db = await getDb();
    const before = await review.getBoard(db, gameId);
    expect(new Set(before.map((s) => s.respondents))).toEqual(new Set([100]));
    expect(
      await startPlay({ gameId, teams: ["A", "B"], scoring: "percent" }),
    ).toEqual({ ok: true, data: undefined });
    const after = await review.getBoard(db, gameId);
    expect(after.map((s) => s.count)).toEqual(before.map((s) => s.count));
    expect((await play.load(hosts.A, gameId)).percent).toBe(true);
  });
});
