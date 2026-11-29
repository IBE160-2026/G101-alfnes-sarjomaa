import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BOARD_SIZE, LABEL_MAX, QUESTION_TEXT_MAX } from "@/lib/limits";
import {
  QUESTION_SETS,
  QUESTION_SETS_BY_LOCALE,
  setLocaleOf,
} from "@/lib/question-sets";
// eslint-disable-next-line no-restricted-imports -- data/ sits outside src, so @/ cannot reach it.
import en from "../../data/question-sets/protoqa-en.json" with { type: "json" };

type Row = {
  metadata: { id: string };
  answers: { clusters: Record<string, { count: number }> };
};

const rows = new Map(
  readFileSync("data/protoqa/dev.crowdsourced.jsonl", "utf8")
    .trim()
    .split("\n")
    .map((line) => JSON.parse(line) as Row)
    .map((row) => [row.metadata.id, row.answers.clusters]),
);

const questions = QUESTION_SETS.flatMap((set) => set.questions);

describe("the ProtoQA Question sets", () => {
  it("FR-33: five sets of five Questions, every id and source Question used once", () => {
    expect(QUESTION_SETS).toHaveLength(5);
    for (const set of QUESTION_SETS) expect(set.questions).toHaveLength(5);
    expect(new Set(QUESTION_SETS.map((s) => s.id)).size).toBe(5);
    expect(new Set(questions.map((q) => q.sourceId)).size).toBe(25);
  });

  it("FR-33 (AC2): each Board is the source's top clusters by count, at most eight, with every Count unchanged and no tie at the cut", () => {
    for (const q of questions) {
      const clusters = rows.get(q.sourceId);
      expect(clusters, q.sourceId).toBeDefined();
      const byCount = Object.entries(clusters!)
        .map(([id, c]) => ({ id, count: c.count }))
        .sort((a, b) => b.count - a.count);
      const n = Math.min(BOARD_SIZE, byCount.length);
      expect(q.groups, q.sourceId).toHaveLength(n);
      // A Board needs Groups to play, and an empty one would make the slot insert throw.
      expect(q.groups.length, q.sourceId).toBeGreaterThanOrEqual(4);
      for (const g of q.groups)
        expect(g.count, g.cluster).toBe(clusters![g.cluster]?.count);
      expect(new Set(q.groups.map((g) => g.cluster)), q.sourceId).toEqual(
        new Set(byCount.slice(0, n).map((c) => c.id)),
      );
      if (byCount.length > n)
        expect(byCount[n - 1].count, q.sourceId).toBeGreaterThan(
          byCount[n].count,
        );
    }
  });

  it("FR-33, NFR-7: every Question text and label is trimmed and within the app's limits, and no label repeats on a Board", () => {
    for (const q of questions) {
      expect(q.text).toBe(q.text.trim());
      expect(q.text.length).toBeGreaterThan(0);
      expect(q.text.length).toBeLessThanOrEqual(QUESTION_TEXT_MAX);
      for (const { label } of q.groups) {
        expect(label).toBe(label.trim());
        expect(label.length).toBeGreaterThan(0);
        expect(label.length, label).toBeLessThanOrEqual(LABEL_MAX);
      }
      expect(new Set(q.groups.map((g) => g.label)).size).toBe(q.groups.length);
    }
  });
});

describe("the English ProtoQA Question sets", () => {
  it("mirror the Norwegian ones, and every text and label is trimmed, within the limits and unique on a Board", () => {
    expect(en.sets.map((s) => s.id)).toEqual(QUESTION_SETS.map((s) => s.id));
    en.sets.forEach((set, i) => {
      const nb = QUESTION_SETS[i];
      expect(set.name.trim()).toBe(set.name);
      expect(set.name.length).toBeGreaterThan(0);
      expect(
        set.questions.map((q) => [
          q.sourceId,
          q.groups.map((g) => [g.cluster, g.count]),
        ]),
      ).toEqual(
        nb.questions.map((q) => [
          q.sourceId,
          q.groups.map((g) => [g.cluster, g.count]),
        ]),
      );
      for (const q of set.questions) {
        expect(q.text).toBe(q.text.trim());
        expect(q.text.length).toBeGreaterThan(0);
        expect(q.text.length).toBeLessThanOrEqual(QUESTION_TEXT_MAX);
        for (const { label } of q.groups) {
          expect(label).toBe(label.trim());
          expect(label.length).toBeGreaterThan(0);
          expect(label.length, label).toBeLessThanOrEqual(LABEL_MAX);
        }
        expect(new Set(q.groups.map((g) => g.label)).size).toBe(
          q.groups.length,
        );
      }
    });
  });
});

it("FR-33, NFR-7 (Story 10.1): a set Game's language is read from its Question text", () => {
  const id = QUESTION_SETS[0].id;
  expect(setLocaleOf(id, QUESTION_SETS[0].questions[2].text)).toBe("nb");
  expect(setLocaleOf(id, QUESTION_SETS_BY_LOCALE.en[0].questions[2].text)).toBe(
    "en",
  );
});
