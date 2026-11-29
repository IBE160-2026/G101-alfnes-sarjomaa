import { z } from "zod";
import { createGameSchema } from "@/lib/game";
import type { Locale } from "@/lib/i18n";
import { nb } from "@/lib/i18n/messages";
// eslint-disable-next-line no-restricted-imports -- data/ sits outside src, so @/ cannot reach it.
import en from "../../data/question-sets/protoqa-en.json" with { type: "json" };
// eslint-disable-next-line no-restricted-imports -- data/ sits outside src, so @/ cannot reach it.
import data from "../../data/question-sets/protoqa-nb.json" with { type: "json" };

// FR-33: the ready-made Question sets, translated from ProtoQA (data/protoqa/ATTRIBUTION.md).
// Server only: the create form gets just {id, name}, so the JSON stays out of the client bundle.
export const QUESTION_SETS = data.sets;

// Epic 10: the same sets with the same ids, in the English of the ProtoQA source. The Host's
// locale picks one at creation; the Game stores the texts, so it never changes language.
export const QUESTION_SETS_BY_LOCALE: Record<Locale, typeof QUESTION_SETS> = {
  nb: data.sets,
  en: en.sets,
};

export const QUESTION_SET_CREDIT = nb["games.setCredit"];

export const createFromSetSchema = createGameSchema.extend({
  questionSet: z
    .string()
    .refine(
      (id) => QUESTION_SETS.some((set) => set.id === id),
      nb["games.pickSet"],
    ),
});
