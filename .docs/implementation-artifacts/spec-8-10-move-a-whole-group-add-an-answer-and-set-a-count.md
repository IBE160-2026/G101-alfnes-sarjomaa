---
title: 'Story 8.10: Move a whole Group, add an answer and set a Count in Review'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: '341bfd5'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/.docs/implementation-artifacts/epic-8-context.md'
  - '{project-root}/.docs/implementation-artifacts/spec-5-3-move-answers-to-another-group-or-a-new-group.md'
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Problem:** Testing the pilot on 2026-11-29, a Participant wrote a word for "svart" that should not be shown, and the Judge put it in a one-answer Group at rank 3. «Men kunne ikke flytte den, bare slette den.» A one-answer Group renders as a compact row with no Answer chip, so there is nothing to tick and move; merging works only by ticking both Groups, and then the higher-ranked label wins, which the Host did not find. The Host also wants to «legge til tall, svaralternativ osv selv».

**Approach:** Three Review operations, all on the current Question, all pessimistic like the Epic 5 ones:
1. **Move a whole Group.** With exactly one Group ticked, the SelectionBar offers "Flytt til gruppe" with the other kept Groups. "Flytt" sends all the Group's Answer ids to the existing `review.moveAnswers`, so the target keeps its label and the emptied Group is deleted, as after any move.
2. **Add an answer.** "Legg til svar" under the Board opens a small form (Svar, Antall). It makes a Group with origin `host`, the typed label as `custom_label`, the Count and no Answers.
3. **Set a Count.** "Endre antall" in the Group menu opens an inline field in place of the Count; Enter saves, Esc cancels.

A new column `answer_group.extra integer not null default 0` holds the Host's adjustment. The **effective Count** is distinct Contributor keys + `extra`; ranking, the line, the lock's snapshot, play and the Review text all use it.

## Boundaries & Constraints

**Always:**
- **Effective Count.** `count(distinct contributor_key) + extra`, in the one SQL query `rankedGroups` already runs, which now left-joins `answer`, so a Group without Answers is listed. `rankGroups` and `boardCut` are unchanged and get that Count (AD-11), so ranking, the "Ikke på brettet" line and `confirmBoard`'s `board_slot.count` follow it. Play reads `board_slot` only (AD-15), so the Host view, the TV page, the Score and the reveal announcement need no change.
- **Endre antall to N** stores `extra = N − distinct keys`, so the Group shows N. N back at the key count gives `extra = 0` and no "satt av deg".
- **Added answer.** Origin `host`, `custom_label` = trimmed label, `extra` = Count, `edit_count` 1, no Answers. `groups_created` + 1, as for "Ny gruppe".
- **Merge.** The survivor's `extra` becomes the sum of the merged Groups' extras (its own included).
- **Move.** A source that keeps an Answer keeps its `extra`. A source left without Answers is deleted, as before, and its `extra` is added to the target, so moving a whole Group moves its whole Count. A new Group from "Ny gruppe" starts at `extra = 0`.
- **Never below 1.** After every merge and move, a touched Group whose effective Count would be below 1 gets `extra = 1 − keys`, so it shows 1. Only a negative `extra` (a Count set below the key count) can cause it; the rule never raises a Count the Host set above the keys.
- **Validation.** Label: the rename rules (1–40 characters after trimming). Count: a whole number from `GROUP_COUNT_MIN` (1) to `GROUP_COUNT_MAX` (999) in `src/lib/limits.ts`; the field's text is coerced, so "", "abc", "2.5", "0" and "1000" all give "Skriv et helt tall fra 1 til 999.". A Question or Group outside the owned Game, discarded Groups included, is `NOT_FOUND` before any write (AD-5). After the lock every operation is `WRONG_STATE` (AD-4).
- **Every edit** clears the Question's reviewed mark and bumps the touched Groups' `edit_count` (AD-15). "Endre antall" bumps no Game counter: FR-18's counters name merge, move, rename, discard and restore, and the Group's `edit_count` already records the change in the usage report.
- **Review text.** A Group with `extra ≠ 0` shows "N (satt av deg)" instead of "N personer", in the card, the checkbox name and the announcements, because the number is no longer a count of people. The Host view and the TV page show `board_slot.count` only, so the room never sees it.
- **Anonymity (FR-11 to FR-13, AD-9, AD-10).** `extra` is one number on a Group, tied to no Answer, Answer set or Contributor key, and no timestamp or ordinal is added. The epic 3 anonymity tests pass unchanged.
- Bokmål, "du" form, no exclamation marks. Ponytail `full`, impeccable Operate mode, WCAG 2.1 AA, 44 px targets.

**Never:**
- No change to `rankGroups`, `boardCut`, `play` or the TV page.
- No new route, table or counter column.
- "satt av deg" never reaches `board_slot`, the Host view or the TV page.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| The pilot's case | tick the one-answer Group "Per", Flytt til "Kari" | Per's Answer under Kari, label "Kari", Per's Group gone, focus on "Kari", "«Per» er flyttet til «Kari», nå 3 personer." | stale tab → refresh |
| Host-added Group ticked alone | no Answers | hint only, no "Flytt til gruppe" (nothing to move); merge still works with a second Group | — |
| Add | Svar "Svart", Antall 5 | Group "Svart", Count 5, "5 (satt av deg)", ranked by 5 | label or Count invalid → field error, focus on the first invalid field |
| Endre antall | Group with 3 keys → 7 | `extra` 4, "7 (satt av deg)", re-ranked | 0, 1000, "x" → field error in the inline field |
| Back to keys | same Group → 3 | `extra` 0, "3 personer" | — |
| Merge with extras | A (3 keys, +2), B (2 keys, +1), one key shared | A shows 4 + 3 = 7 | — |
| Whole move with extra | B (2 keys, +4) into C (1 key) | C shows 3 + 4 = 7, B gone | — |
| Partial move below 1 | A (3 keys, −2 = 1) loses two of its three keys | A's `extra` → 0, A shows 1 | — |
| Lock | Svart 5, i (1 key, set 2) | slots 1 and 2: "Svart" 5, "i" 2 | — |

</intent-contract>

## Code Map

- `src/server/db/schema.ts`, `drizzle/0017_hard_legion.sql` -- `answer_group.extra integer not null default 0`. One `ADD COLUMN` with a default: **additive**. Code deployed before the merge never names the column, inserts get 0, and its reads ignore it, so the migration can run on Neon before the merge with no downtime window (unlike 0016).
- `src/lib/limits.ts` -- `GROUP_COUNT_MIN`, `GROUP_COUNT_MAX`.
- `src/lib/review.ts` -- the shared label rule, `addGroupSchema`, `setCountSchema`.
- `src/lib/format.ts` -- `groupCount(n, adjusted)`: "N (satt av deg)" or "N personer".
- `src/server/grouping/index.ts` -- `mergeGroups` sums extras; `moveAnswers` carries an emptied source's extra; `keepCountPositive`; new `addGroup` and `setCount` writers (AD-1: grouping owns `answer_group`). The distinct-key subquery is raw SQL, so the outer `answer_group.id` can never resolve to `answer.id`.
- `src/server/review/index.ts` -- `rankedGroups` (left join, effective Count, `extra`), `ReviewGroup.adjusted`, `MergeResult.adjusted`, new `addGroup` and `setCount` entry points.
- `src/app/spill/[id]/actions.ts` -- `addGroup`, `setGroupCount`.
- `src/components/ReviewGroups.tsx` -- whole-Group move in the SelectionBar, the inline count field, `AddGroup` (local to the file, since it shares `FailureNotice` and the live region).
- `src/components/GroupCard.tsx` -- `adjusted`, `countEdit`; a Group with no chip is a compact row.
- `src/components/GroupMenu.tsx` -- "Endre antall".
- `src/app/spill/[id]/gjennomgang/page.tsx` -- passes `questionId`.
- Tests: `tests/integration/review.test.ts` (shape updates and a new describe with six tests), `tests/e2e/review-counts.spec.ts` (new).

## Tasks & Acceptance

**Execution:**
- Schema and migration, grouping and review writers, actions, UI, tests.
- Docs: PRD §0, §1.1, §3 (Count, Score), FR-19, FR-20, §11 (amended 2026-11-29, Story 8.10) + `./scripts/sync-brief.sh`; spine AD-10, AD-11, AD-15 and the data model; EXPERIENCE.md Review anatomy and operations; epics.md Story 8.10; sprint-status; `tests/TRACE.md`; README.

**Acceptance Criteria:**
- AC1 (FR-20 · integration, e2e): Given a one-answer Group ticked alone, when the Host moves it to another Group, then that Group holds the Answer under its own label, the source is gone and the Count is recomputed from distinct keys.
- AC2 (FR-20, FR-18 · integration, e2e): Given a Question in Review, when the Host adds "Svart" with Count 5, then a Group with origin `host`, label "Svart", `extra` 5 and no Answers ranks by 5, `groups_created` goes up and the mark is cleared; a bad label or Count gives the field message and a foreign, random or malformed Question `NOT_FOUND`, with nothing changed.
- AC3 (FR-20 · integration, e2e): Given a Group with K keys, when the Host sets its Count to N (1–999), then `extra = N − K`, the Group shows "N (satt av deg)" and re-ranks; setting K again clears the mark "satt av deg"; a bad Count or a discarded Group changes nothing.
- AC4 (FR-20, AD-11 · integration): merge sums extras; a whole-Group move carries the extra; a partial move keeps it on the source; no Group is left below 1.
- AC5 (FR-19, FR-21, AD-15 · integration, e2e): the effective Count orders the Board, decides the line and is the Count the lock freezes; the Host view and the TV page show it without "satt av deg"; after the lock adding and setting are `WRONG_STATE`.

## Design Notes

- **Why a column, not Answer rows.** Fake Answers would need Contributor keys and would be indistinguishable from real ones in the anonymity tests and the report. One integer on the Group keeps the Answers real and the adjustment visible.
- **Why carry an emptied source's extra.** "Extras stay with their Group" holds while the Group exists. A Group that a move empties is deleted, and dropping its extra would make "move this Group into Svart" lose the Count the Host set on it. Carrying it makes a whole-Group move add up like a merge, with the target's label.
- **Why the floor of 1.** A Group on the Board with Count 0 or less would score nothing or subtract. The floor touches only a Group whose Host-set Count was below its keys, and only as far as needed.
- **Whole-Group move from the client.** The client already has every Answer id of a Group in its chips, and `moveAnswers` already validates them inside the owned Game, so no new server path was needed.
- **Copy.** "Legg til svar" (button and form heading), "Svaret kommer på brettet med antallet du skriver, som om så mange hadde svart det.", fields "Svar" and "Antall", "Legg til" and "Avbryt". Announcements: "«Per» er flyttet til «Kari», nå 3 personer.", "«Svart» er lagt til med 5, plass 1.", "Antallet er 4, plass 2.".

## Verification

**Commands:**
- `npx prettier --check . && npm run lint && npm run typecheck && npm run test` -- green before the commit.
- `npx drizzle-kit check` -- clean.
- `npm run test:e2e` -- green at the end of the branch. Screenshots of the add form with an error and of two Host-set Counts at 1280 px were inspected.

## Spec Change Log

## Auto Run Result

Status: done. See the commit for the files; gates as under Verification.
