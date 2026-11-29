import { z } from "zod";
import { createGameSchema } from "@/lib/game";
import type { Locale, MessageKey } from "@/lib/i18n";
import { nb } from "@/lib/i18n/messages";
// eslint-disable-next-line no-restricted-imports -- data/ sits outside src, so @/ cannot reach it.
import en from "../../data/question-sets/protoqa-en.json" with { type: "json" };
// eslint-disable-next-line no-restricted-imports -- data/ sits outside src, so @/ cannot reach it.
import data from "../../data/question-sets/protoqa-nb.json" with { type: "json" };

// FR-33: the ready-made Question sets, translated from ProtoQA (data/protoqa/ATTRIBUTION.md).
// Server only: the create form gets just {id, name}, so the JSON stays out of the client bundle.
export const QUESTION_SETS = data.sets;

// Epic 10: the same sets in the English of the ProtoQA source. The English file holds only
// names, texts and labels, and the Norwegian one gives ids, clusters and Counts, so the two
// cannot drift apart. The Host's locale picks one at creation; the Game stores the texts, so
// it never changes language.
const english = en as {
  sets: Record<string, string>;
  questions: Record<string, { text: string; groups: Record<string, string> }>;
};
export const QUESTION_SETS_BY_LOCALE: Record<Locale, typeof QUESTION_SETS> = {
  nb: data.sets,
  en: data.sets.map((set) => ({
    ...set,
    name: english.sets[set.id],
    questions: set.questions.map((q) => {
      const { text, groups } = english.questions[q.sourceId];
      return {
        ...q,
        text,
        groups: q.groups.map((g) => ({ ...g, label: groups[g.cluster] })),
      };
    }),
  })),
};

// FR-33's credit for the sets of one language, worded in the viewer's: the Norwegian sets
// are translated and adapted, the English ones only adapted.
export const SET_CREDIT: Record<Locale, MessageKey> = {
  nb: "games.setCredit",
  en: "games.setCreditEn",
};

// The language a Game was made from a set in, read from one of its Questions.
// shortcut: inferred from a Question's text, since the Game stores only the set's id; store the set's locale on the Game if a text ever reads the same in both files.
export function setLocaleOf(setId: string, questionText: string): Locale {
  const set = QUESTION_SETS_BY_LOCALE.en.find((s) => s.id === setId);
  return set?.questions.some((q) => q.text === questionText) ? "en" : "nb";
}

export const createFromSetSchema = createGameSchema.extend({
  questionSet: z
    .string()
    .refine(
      (id) => QUESTION_SETS.some((set) => set.id === id),
      nb["games.pickSet"],
    ),
});
