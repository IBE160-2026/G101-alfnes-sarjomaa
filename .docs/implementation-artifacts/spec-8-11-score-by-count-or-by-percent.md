---
title: 'Story 8.11: Score by count or by percent'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: '341bfd5'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/.docs/implementation-artifacts/epic-8-context.md'
  - '{project-root}/.docs/implementation-artifacts/spec-6-1-name-the-teams-and-start-play.md'
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Problem:** A slot is always worth its Count, the number of people who gave that answer. Testing the pilot on 2026-11-29, the Host asked to choose: «La det også være mulig for spill lager for å velge om poeng deles som "poeng stemt" eller "% antall"».

**Approach:** Team setup (`/spill/[id]/lag`) gets a radio group "Poeng" with "Antall som svarte" (the default, today's behaviour) and "Prosent av dem som svarte". `play.start` saves the choice in the new column `game.scoring`. In percent mode a slot is worth `round(100 × Count ÷ respondents)`, at most 100, where respondents is the number of Answer sets that answered the slot's Question. The lock stores that number on each `board_slot` row, beside the frozen Count (AD-15). `review.getBoard`, the only read of the Board, computes the slot's value, so the answer key, the Reveal, the Score and the TV page all follow with no change to play's logic. The TV page and the Host view show the value as "43 %"; Team Scores stay plain points.

## Boundaries & Constraints

**Always:**
- **Respondents.** At `confirmBoard`, per Question: `count(distinct contributor_key)` over every Answer of the Question (discarded Groups included), read before `clearContributorData`, stored on each of the Question's `board_slot` rows as `respondents`. Every submitted Answer set answers every Question (FR-6), so it equals the number of Answer sets at close; storing it per Question keeps the rule right without relying on that. It is a count only, the same kind of number as the FR-8 progress count, tied to no Answer set or key (FR-13, AD-10).
- **Question sets (FR-33).** ProtoQA asked about 100 people per Question: the raw answer totals of the 25 Questions used are 99 to 101, and the clusters' Counts are out of those. `createFromQuestionSet` stores `respondents = QUESTION_SET_RESPONDENTS` (100) on every slot, so a set Game's percentage equals its Count.
- **Value.** `case when game.scoring = 'percent' then least(100, round(100.0 × count ÷ respondents))::int else count end`, in SQL in `getBoard` (AD-11: computed, never stored). Postgres rounds half away from zero, so 62.5 → 63 and 12.5 → 13. The clamp matters only when Host-set Counts (Story 8.10) exceed the respondents. The sum over a Board may pass 100, since each person gives up to five Answers; Team setup says so in one line.
- **Saving the choice.** `startPlaySchema.scoring` is `"count" | "percent"`, default `"count"`. `play.start` writes it with `games.setScoring` in the start transaction, under the Game lock. A Board locked before this story has `respondents` null; percent on it is refused with `INVALID_INPUT` and the field message "Dette brettet ble låst før prosent fantes. Velg antall.", and nothing is written. Count mode works on every Board.
- **Display.** TV tiles (scored and unscored) and the Host view's answer key show "N %" with a no-break space in percent mode; in count mode the visible number and the sr-only " poeng" are unchanged. Team Scores and the Reveal announcement ("«label», 43 poeng til Lag 1.") stay in points, which is what the Team gets.
- **UI.** A `fieldset` with the legend "Poeng", two native radios at 44 px rows, the helper "Med prosent kan svarene på ett spørsmål til sammen gi over 100 poeng, fordi hver deltaker kan gi opptil fem svar." tied with `aria-describedby`. Bokmål, ponytail `full`, impeccable Operate mode, WCAG 2.1 AA, axe clean.

**Never:**
- No stored Score, no second play path, no change to the reveal log (AD-16).
- No change to `confirmBoard`'s Counts or the Board order: the mode changes a slot's value, not its rank.
- The mode cannot change after play starts.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Default | start with no mode | `scoring = count`, slots worth their Count | — |
| Percent | 8 respondents; Counts 5, 3, 2 | slots 63, 38, 25 | — |
| Clamp | Count 6 (Host-set), 4 respondents | 100 | — |
| Score over 100 | Lag 1 reveals 63 and 38 | Score 101; Undo the 38 → 63 | — |
| Question set | "Hjemme", percent | every slot equals its Count | — |
| Old Board | `respondents` null, percent | refused, still *ready*, no Teams | `INVALID_INPUT`, field message in the Team setup Notice |
| Unknown mode | `scoring: "share"` | refused | `INVALID_INPUT` "Velg hvordan poengene telles." |

</intent-contract>

## Code Map

- `src/server/db/schema.ts`, `drizzle/0018_skinny_night_nurse.sql` -- enum `scoring_mode`, `game.scoring` (not null, default `count`), `board_slot.respondents` (nullable integer). A new type and two `ADD COLUMN`s: **additive**. Code deployed before the merge never names either column; its `confirmBoard` leaves `respondents` null and its `play.start` leaves `scoring` at `count`, which the new code reads as today's behaviour. The migration can run on Neon before the merge (unlike 0016). A Board locked by the old code during that window has no respondents, so only count mode is offered for it.
- `src/lib/play.ts` -- `SCORING_MODES`, `Scoring`, `QUESTION_SET_RESPONDENTS`, `scoring` in `startPlaySchema`.
- `src/server/games/index.ts` -- `getOwned` returns `scoring`; `setScoring`.
- `src/server/review/index.ts` -- `confirmBoard` and `createFromQuestionSet` store `respondents`; `getBoard` joins `game`, returns `respondents` and computes `count`.
- `src/server/play/index.ts` -- `start` saves the mode and refuses percent on a Board without respondents (read through `getBoard`, AD-15); `PlayView.percent`.
- `src/components/TeamSetup.tsx` -- the radio group. `src/components/TvBoard.tsx` -- `SlotValue` and the `percent` prop; `PlayView.tsx` passes it; `HostPlay.tsx` uses `SlotValue`.
- Tests: `tests/integration/play.test.ts` (three new, one shape), `tests/integration/question-sets.test.ts` (one new), `tests/integration/anonymity.test.ts` and `host-view.test.ts` (the new columns in the fixed lists); `tests/e2e/question-sets.spec.ts` (one new).

## Tasks & Acceptance

**Execution:**
- Schema and migration, server, UI, tests.
- Docs: PRD §3 (Score), FR-23, FR-25, FR-33, §11 (amended 2026-11-29, Story 8.11) + `./scripts/sync-brief.sh`; spine AD-11, AD-15, AD-16 and the data model; EXPERIENCE.md Team setup and play rows; epics.md Story 8.11; sprint-status; `tests/TRACE.md`; README.

**Acceptance Criteria:**
- AC1 (FR-23 · integration, e2e): Given Team setup, then "Poeng" offers "Antall som svarte" (checked) and "Prosent av dem som svarte"; starting saves the choice on the Game; an unknown mode, or percent on a Board without respondents, is `INVALID_INPUT` and nothing is written.
- AC2 (FR-25, AD-11 · integration): Given percent mode, then each slot is worth `round(100 × Count ÷ respondents)`, at most 100, in the answer key, the Reveal and the Score; the Score may pass 100; Undo subtracts the same value.
- AC3 (FR-24 · integration, e2e): Given percent mode, then the TV page and the Host view show the slot value with "%", and Team Scores in points; axe is clean.
- AC4 (FR-33 · integration): Given a Game from a Question set, then every slot has 100 respondents, so percent mode leaves every value equal to its Count.
- AC5 (FR-13, FR-21 · integration): Given a lock, then each `board_slot` row holds its Question's respondent count, one number per Question, and no other new column.

## Design Notes

- **Why on `board_slot`, not `question`.** The lock already writes the snapshot play reads (AD-15), in `review`, which owns `board_slot`. Putting the number there needs no new writer for `question` (whose only write after *draft* is the reviewed mark) and keeps play reading the Board only through `getBoard`. The number repeats on up to eight rows per Question.
- **Why compute in `getBoard`.** The Score is already the SQL sum of `getBoard`'s `count` over a Team's scored Reveals (AD-11). Making `count` the slot's value in both modes changes the Score, the Reveal result, the answer key and the TV page in one place.
- **Why refuse percent on an old Board.** The Contributor keys are gone after the lock, so the respondents of a Board locked before this story cannot be recovered. Refusing with a field message is smaller and more honest than guessing a number.

## Verification

**Commands:**
- `npx prettier --check . && npm run lint && npm run typecheck && npm run test` -- green before the commit.
- `npx drizzle-kit check` -- clean.
- `npm run test:e2e` -- green at the end of the branch. Screenshots of Team setup and of the TV page with "43 %" at 1920×1080 were inspected.

## Spec Change Log

## Auto Run Result

Status: done. See the commit for the files; gates as under Verification.

## Review fixes

From the three reviews of Stories 8.8 to 8.11 (`reviews/story-8-8-til-8-11-{bmad-code-review,ponytail-review,impeccable-audit}.md`), committed in `5f03688`.

- **bmad 5 (FR-25 still says a Score is the sum of the Counts):** done in the docs commit "Gjennomgangsrettinger i PRD, UX, epics, spesifikasjoner og sporing (story 8.8–8.11)". The two FR-25 bullets now say "value" (the Count, or the percentage with percent scoring), marked as amended 2026-11-29, Story 8.11, and `epic-8-context.md` says the same; `./scripts/sync-brief.sh` refreshed `PRD.md`.
- **bmad 4 (no test for an unscored tile in percent mode):** done in `55874ae`. The AC2 test reveals "Per" unscored and expects "Per 25 % uten poeng" on the TV page; the test was checked to fail with the unscored `%` removed. `SlotValue` was not reused there, because its count branch adds a screen-reader " poeng" that would read "5 poeng uten poeng".
- **impeccable N5 (the scoring sentence reads as applying to both radios and mixes units):** done in `55874ae`. The line sits directly under the percent radio, indented to its label, and only that radio has `aria-describedby`; the wording is "Med prosent kan summen av svarene på ett spørsmål bli over 100 %, fordi hver deltaker kan gi opptil fem svar.", with a no-break space before "%". The legend stays "Poeng" (the optional rename was not needed).
- **bmad 6 (FR IDs in test titles):** done in `55874ae`: FR-23 for AC1, FR-25 and FR-24 for AC2 and AC3, and FR-23, FR-24 in the e2e title.
