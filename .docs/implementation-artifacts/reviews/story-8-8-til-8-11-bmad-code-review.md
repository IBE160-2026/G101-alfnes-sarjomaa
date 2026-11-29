# Stories 8.8 to 8.11 code review (bmad-code-review)

- **Date:** 2026-11-29
- **Scope:** `git diff main...epic-8-tilbakemeldinger`, which covers Stories 8.8 (fill the Game title from a Question set), 8.9 (the page `/spill/sett` with the ready-made sets), 8.10 (move a whole Group, add an answer and set a Count in Review) and 8.11 (score by count or by percent). Seven commits, from `83c7520` to `16a06ac`, on the merge base `341bfd5` (the specs' `baseline_revision`).
  - 47 files changed, +4,648/-121.
  - The reviewers read the whole diff except `drizzle/meta/0017_snapshot.json` and `0018_snapshot.json` (2,522 generated lines): 3,740 lines, about 226 kB. The snapshots were checked with `drizzle-kit check` in triage (see "Verified clean").
- **Mode:** `full`. The diff was checked against:
  - `spec-8-8-fill-the-game-title-from-a-question-set.md`, `spec-8-9-read-the-ready-made-question-sets.md`, `spec-8-10-move-a-whole-group-add-an-answer-and-set-a-count.md` and `spec-8-11-score-by-count-or-by-percent.md`, including their Always/Never lists, I/O matrices and ACs. The 8.10 and 8.11 specs ask for this follow-up review (`followup_review_recommended: true`);
  - `epic-8-context.md` and Stories 8.8 to 8.11 in `epics.md`;
  - the PRD: FR-11 to FR-13, FR-19 to FR-25 and FR-33 as amended on 2026-11-29;
  - `ARCHITECTURE-SPINE.md`, with AD-10, AD-11, AD-15 and AD-16 as amended;
  - the 2026-11-29 amendments in `EXPERIENCE.md`.
- **Layers:** Blind Hunter, Edge Case Hunter, Verification Gap and Acceptance Auditor. All four completed and none failed.
- **Focus asked for by the orchestrator:**
  - the effective Count through merge, move, an emptied Group and the floor of 1; ranking and the "Ikke på brettet" line;
  - the Board lock snapshot (AD-15), and play and Undo with percent values: rounding, the clamp at 100, and `respondents` null on a Board locked before the migration;
  - anonymity (FR-11 to FR-13): whether `extra` or `respondents` links anything, and whether respondents per slot reveal anything with few Answer sets;
  - ownership and state guards on the new server actions, validation limits, and the Question-set rule `respondents = 100`;
  - whether migrations 0017 and 0018 are additive and safe to run on Neon before the merge, with the old code running against the new schema;
  - `/spill/sett` behind login.
- **Triage:**
  - Every claim was checked at the cited lines, and past the diff where needed: `src/server/review/index.ts` (`rankedGroups`, `placeOf`, `ownedGroup`, `mergeGroups`, `moveAnswers`, `addGroup`, `setCount`, `confirmBoard`, `createFromQuestionSet`, `getBoard`), `src/server/grouping/index.ts` (whole file), `src/server/play/index.ts` (whole file), `src/server/collection/index.ts` (`close`, `SUBMISSIONS_MIN`), `src/lib/answer-set.ts`, `src/lib/ranking.ts`, `src/lib/review.ts`, `src/lib/play.ts`, `src/server/games/index.ts`, `src/app/spill/actions.ts`, `src/app/spill/page.tsx`, `src/components/ReviewGroups.tsx`, `GroupCard.tsx`, `GroupMenu.tsx`, `TeamSetup.tsx`, `TvBoard.tsx`, `HostPlay.tsx`, `CreateGameForm.tsx`, `CreateFromSet.tsx`, `tests/integration/review.test.ts`, `play.test.ts`, `authz.test.ts`, `anonymity.test.ts`, `tests/e2e/review-counts.spec.ts` and `question-sets.spec.ts`.
  - **Old code against the new schema:** the tree at `341bfd5` (the code that runs on the pilot until the merge) was exported to a scratch directory, given this branch's `drizzle/` folder, and its integration suite was run on PGlite and on a throwaway `postgres:17-alpine` container (see "Verified clean").
  - **Migration with existing data:** on the same container, migrations 0000 to 0016 were applied, then a Host, a Game in *in_review* with a Group and an Answer, and a Game in *ready* with a `board_slot` were inserted, then 0017 and 0018 were applied in one transaction, as Drizzle's migrator does. Old-style inserts that name none of the new columns were run afterwards.
  - No OpenRouter call was made, and no `.env` file was read.
- **Test run:**
  - `npm run test` (PGlite): 49 files, 854 passed and 1 skipped.
  - `TEST_POSTGRES_URL=… npx vitest run tests/integration` against Postgres 17, as the CI Postgres job does: 26 files passed, 1 failed and 1 skipped; 498 tests passed, 1 failed and 5 skipped. The failure is `grouping.test.ts` "a Game deleted while its first calls run stops the run quietly". It passed twice when the file was run alone, and the old code fails the same test under the same load, so it is a timing-sensitive test that this diff does not touch.
  - `npx drizzle-kit check`: clean.
  - `npm run test:e2e` was not run, because other agents use the ports. The specs record the author's runs.
- **No fixes were applied.** No source file, story spec, `deferred-work.md` or sprint status was changed. The step-04 write-back to the story files was skipped on purpose, because this run was asked to triage and report only.

## Summary

| Severity | Count | Routing |
|---|---:|---|
| High | 0 | |
| Medium | 0 | |
| Low | 7 | 6 patch, 1 defer |
| Dismissed | 15 | see the last section |

The layers raised 39 findings: Blind Hunter 12, Edge Case Hunter 9, Verification Gap 4 and Acceptance Auditor 7. The Acceptance Auditor also listed the areas it checked and found in line with the specs, and found no blocking violation. Triage added one observation of its own (dismissed item 3). Findings with the same cause were merged into 7 entries, and 15 were dismissed.

### Verified clean (checked in triage, not only claimed by a layer)

- **The effective Count holds through every Review operation (Story 8.10).**
  - `rankedGroups` computes `count(distinct contributor_key) + extra` in its one query, and the join is now a left join, so a Host-added Group with no Answers is listed with Count = `extra` (`review/index.ts`). `rankGroups` and `boardCut` are unchanged, so ranking, the "Ikke på brettet" line and `placeOf` all use the effective Count.
  - **Merge** reads the sources' extras before the delete and adds them to the survivor (`grouping/index.ts:79-102`). The I/O matrix case (A 3 keys + 2, B 2 keys + 1, one key shared → 7) is pinned in `review.test.ts`.
  - **Move** looks up the emptied sources after the update, adds their extras to the target, and only then deletes them. A source that keeps an Answer keeps its extra. A whole-Group move from the client sends every chip id, which `moveAnswers` already validates inside the owned Game, so no new server path was added.
  - **The floor of 1** (`keepCountPositive`, `grouping/index.ts:54`) runs after every merge and move, on the target and every source that still exists. It only rewrites rows where `extra + keys < 1`, so it never lowers a Count the Host set above the keys. The correlated subquery is raw SQL on `answer_group.id`, so it cannot resolve to `answer.id`.
  - **Endre antall** stores `extra = N − keys` in one statement, under the Game lock. `ownedGroup` refuses a discarded Group, a Group of another Game, a random UUID and a malformed id with `NOT_FOUND` before any write.
- **The lock freezes the right numbers (AD-15).**
  - `confirmBoard` reads `rankedGroups` (effective Counts) and `count(distinct contributor_key)` over every Answer of the Question, discarded Groups included, both before `clearContributorData` empties the keys. `anonymity.test.ts` checks `respondents = 3` after a lock with three sets.
  - `createFromQuestionSet` stores `respondents = 100` on every slot, so a set Game's percentage equals its Count (`question-sets.test.ts`).
- **Percent values are computed in one place and cannot divide by zero (Story 8.11).**
  - `getBoard` is still the only read of the Board. Its `case` gives `least(100, round(100.0 × count ÷ respondents))::int` in percent mode and the frozen Count otherwise. `teamsWithScores`, `readPlay`, `reveal` and `undo` all read through it, so the answer key, the Reveal, the Score and Undo agree. `play.test.ts` pins 62.5 → 63, 37.5 → 38, 12.5 → 13, the clamp (150 → 100), a Score of 101 and Undo back to 63.
  - `respondents` is never 0. `close` refuses fewer than `SUBMISSIONS_MIN` (3) Answer sets, and `parseAnswerSet` refuses a set without at least one Answer per Question, so every Question of a collected Game has at least 3 respondents. A set Game has 100.
  - A Board locked before the migration has `respondents` null. `play.start` refuses percent on it inside the start transaction, before the Teams are inserted, so nothing is written. Count mode reads `count` only and works on every Board.
  - `game.scoring` is written once, in `play.start`, under the Game lock. The only way into *playing* is *ready* → *playing*, so the mode cannot change after play starts.
- **Anonymity holds (FR-11 to FR-13, AD-9, AD-10).**
  - `extra` is one integer on a Group, and `respondents` is one integer per Question, repeated on its slots. Neither is tied to an Answer, an Answer set or a Contributor key, and no timestamp or ordinal was added.
  - **Respondents with few Answer sets reveal nothing new.** Every set answers every Question, so `respondents` is the number of Answer sets at close, which the Host already sees in the progress count ("N svar mottatt"). `readPlay` strips it: the client gets only `id`, `position`, `label` and `count`. With 3 respondents a percentage is a Count times 33.3, and the Count itself is already shown in count mode.
  - The Review client gets the effective Count and an `adjusted` flag, never `extra` or the key count. After the lock, the keys are nulled, so `count − extra` gives at most a slot's number of people, which the frozen Count already shows when the Group was not adjusted.
  - The anonymity and fixed-column tests were updated for both new columns and pass.
- **Ownership and state guards are right on both new actions.**
  - `addGroup` and `setGroupCount` go through `hostAction`, and both server functions take `lockForMutation` with `hostId` and `PERMITTED.editReview` (`in_review` only) before any read. A foreign Game is `NOT_FOUND` (AD-5), and every other state is `WRONG_STATE` (AD-4). `addGroup` then checks that the Question belongs to that Game, after a UUID check.
  - Validation runs before the transaction: the label uses the rename rule (1 to 40 characters after trimming), and the Count is a whole number from 1 to 999.
  - The proof is thinner than the code (finding 1).
- **Migrations 0017 and 0018 are additive and safe to run on Neon before the merge.**
  - 0017 adds `answer_group.extra integer not null default 0`. 0018 creates the enum `scoring_mode` and adds `game.scoring` (not null, default `count`) and `board_slot.respondents` (nullable). Creating an enum and using it in the same transaction is allowed. Only `ALTER TYPE … ADD VALUE` has that restriction.
  - On Postgres 17 with seeded rows, both applied in one transaction. Existing rows got `extra = 0`, `scoring = count` and `respondents = null`. Old-style inserts into `game`, `answer_group` and `board_slot` that name none of the new columns succeeded.
  - **The code at `341bfd5`, run against the new schema,** passed every integration test on PGlite (490 passed) and on Postgres 17 (485 passed). The only failures were the fixed column lists in `host-view.test.ts` and `anonymity.test.ts`, which list the columns and so must fail on a new column, plus the timing-sensitive grouping test noted under "Test run".
  - A Board that the old code locks between the migration and the deploy gets `respondents` null, and so can only be played in count mode. That is the behaviour the spec describes.
  - **Rollback:** if the code is rolled back after the merge, the old `rankedGroups` inner join hides Host-added Groups in Review and ignores `extra`. Boards already locked keep their frozen Counts. Nothing fails, so a plain revert of the code is safe, unlike 0016.
  - `drizzle-kit check` is clean, so `schema.ts`, the SQL and the snapshots agree.
- **`/spill/sett` is behind login and sends only the Questions (Story 8.9).**
  - The page calls `auth.requireHost()` first, which redirects to `/logg-inn`. The static segment `sett` wins over `/spill/[id]` in Next's router.
  - The page is a server component that renders only `name` and each Question's `text`. `CreateFromSet` gets only `id` and `name`, and `/spill` passes only `{ id, name }` to `CreateGameForm`. No Group label or Count reaches the client.
  - "Lag spill" goes through the existing `createGame` action, which validates and calls `requireHost` again.
- **The title fill follows the spec (Story 8.8).** An empty or whitespace title, or the untouched name of the set chosen before, takes the new set's name. "Jeg skriver egne" leaves the title. There is no server change.

## Findings

### Low

#### 1. `authz.test.ts` has no foreign-ID case for "Legg til svar" or "Endre antall"

- **Location:** `tests/integration/authz.test.ts:389-410`; `src/server/review/index.ts:348` (`addGroup`) and `:377` (`setCount`).
- **Source:** Acceptance Auditor. Verified in triage.
- **What happens:**
  - The loop that sends Host B's calls at Host A's Review covers move, split, rename, discard and restore. The two new actions are not in it, though the Epic 8 convention is that every new Host action gets a foreign-ID case there.
  - `review.test.ts` checks `addGroup` with a foreign Question, but only under the owner's own `gameId`. For `setCount` it checks only a discarded Group. No test sends another Host's Game, another Game's Group, a random UUID or a malformed id to `setCount`.
  - The code is correct today (see "Verified clean"). But if `setCount` were changed to skip `ownedGroup`, or to lock without `hostId`, a Host could change Counts in another Host's Game, and every test would still pass.
- **Fix:** add both calls to the loop: `review.addGroup(hosts.B, { gameId, questionId, label: "Ny", count: 3 })` and `review.setCount(hosts.B, { gameId, groupId: groupIds[0], count: 3 })`, plus the `addGroup` and `setGroupCount` actions with `notFound`. The existing `expect(await stateOfA()).toEqual(before)` then shows that nothing changed.

#### 2. The AC3 test checks a snapshot taken before the bad Counts were sent

- **Location:** `tests/integration/review.test.ts:1967-1978`.
- **Source:** Acceptance Auditor. Verified in triage.
- **What happens:** the test takes `before`, sends "0", "1000" and "x", and then asserts `before.rows[0].groups.find(A)?.extra === -2`. That reads the old snapshot, so the assertion cannot fail. AC3's "a bad Count … changes nothing" is not checked. The behaviour is right, because validation runs before the transaction.
- **Fix:** take a fresh snapshot after the three calls and compare it to `before`: `expect(await snapshot(gameId, ids)).toEqual(before)`.

#### 3. Saving "Endre antall" without changing the number counts as an edit

- **Location:** `src/components/ReviewGroups.tsx:331-364` (`onCountKey`).
- **Source:** Blind Hunter and Edge Case Hunter.
- **What happens:**
  - Rename returns early when the text is unchanged (`if (label === renaming.label) return closeRename();`). `onCountKey` has no such check.
  - A Host who opens "Endre antall" to look, and presses Enter on the prefilled value, calls `setGroupCount`. That clears the Question's reviewed mark, so the Host must mark it again before "Lås brettet" works, and it bumps the Group's `edit_count`, so the usage report counts an edit that did not happen.
- **Fix:** keep the shown Count in `Counting` (`{ groupId, count: g.count, value, error }` in `openCount`), and in `onCountKey` return `closeCount()` when `value.trim() === String(counting.count)`.

#### 4. Three new behaviours have no test

- **Location:** `src/components/TvBoard.tsx:143`; `src/components/ReviewGroups.tsx` (the merge and whole-move announcements); `tests/e2e/question-sets.spec.ts:177-189`.
- **Source:** Verification Gap (two gaps, pre-verified), Blind Hunter and Acceptance Auditor.
- **What happens:**
  - **An unscored tile in percent mode.** The unscored branch got its own `{percent && " %"}`, apart from `SlotValue`. Every percent test reveals a scored slot. If that line were dropped, the TV would show "63 %" for a scored slot and a bare "63" next to "uten poeng", and no test would fail.
  - **"(satt av deg)" in an announcement.** The merge and whole-move announcements now use `groupCount(m.count, m.adjusted)`, and the server's `adjusted: true` is pinned. But the only e2e announcements are for Groups that were not adjusted ("nå 3 personer"). If either call went back to `people(m.count)`, a screen reader would hear "nå 7 personer" while the card says "7 (satt av deg)".
  - **`/spill/sett` logged out, and Group labels on that page.** No test opens the page logged out (the 8.9 I/O matrix says it redirects to `/logg-inn`). The check that no Board content is shown looks for one Count per set and no label.
- **Fix:**
  - In the 8.11 AC2 test in `play.test.ts`, reveal Per with `scored: false` and expect "Per 25 %" followed by "uten poeng" in the TV text.
  - In `review-counts.spec.ts`, after "Endre antall" on Ola, move or merge a Group into Ola and expect "(satt av deg)" in the live region.
  - In `question-sets.spec.ts`, open `/spill/sett` in a fresh context and expect the URL `/logg-inn`, and check that the page does not contain the first Group's label of each set.

#### 5. The PRD still says a Score is the sum of the Counts

- **Location:** `.docs/planning-artifacts/prds/prd-Toppsvar-2026-10-12/prd.md:388-389` (FR-25); `.docs/implementation-artifacts/epic-8-context.md:26`.
- **Source:** Acceptance Auditor. Verified in triage.
- **What happens:** the glossary (line 129) and the new FR-25 bullet (line 390) describe percent scoring. But the two bullets just above it still say that a scored Reveal "adds the Count to the current Team's Score" and that "A Team's Score always equals the sum of the Counts of its scored Reveals". In percent mode both are false. `epic-8-context.md` repeats the second sentence. A grader reading FR-25 from the top meets a rule that the bullet under it breaks.
- **Fix:** change both bullets to "the Group's value", with a pointer to the percent bullet, and add "(Amended 2026-11-29, Story 8.11.)". Run `./scripts/sync-brief.sh` afterwards. Update the epic context line in the same commit.

#### 6. Some new test titles do not name their FR

- **Location:** the new tests in `tests/e2e/question-sets.spec.ts` (8.8, 8.9, 8.11), `tests/e2e/review-counts.spec.ts` (8.10), and in `tests/integration/review.test.ts` (8.10 AC3), `play.test.ts` (8.11 AC1) and `question-sets.test.ts` (8.11 AC4).
- **Source:** Acceptance Auditor.
- **What happens:** the epic's convention is that test titles carry FR IDs, and `tests/TRACE.md` is built on them. These titles give only the Story and AC numbers. The specs' AC lines do name the FRs (FR-33, FR-20, FR-23, FR-24), so a grader going from an FR to its tests by searching misses them.
- **Fix:** add the FR from each AC line to the title, for example "Story 8.10 (AC3), FR-20: Endre antall …".

#### 7. The inline "Antall" field cannot be saved on an iPhone (defer)

- **Location:** `src/components/ReviewGroups.tsx:456` (`inputMode="numeric"` on the inline count field).
- **Source:** Blind Hunter.
- **What happens:**
  - The field saves on Enter and cancels on Esc, as EXPERIENCE.md says, with no button. With `inputMode="numeric"`, the iPhone number pad has no Return key, so a Host reviewing on an iPhone cannot save it.
  - The "Legg til svar" form has its own buttons, and rename uses a text keyboard with Return, so only this field is affected.
- **Why deferred:** EXPERIENCE.md puts Host pages on a laptop and calls Review the most demanding of them, so this is outside the target devices. If the group wants Review to work on a phone, deleting `inputMode="numeric"` from this one field is enough, since the server validates the number anyway.

## Dismissed

1. **No ceiling after merge or move** (Blind Hunter). Two added answers at 999, merged, give 1998. That is real, but a Host has to type two Counts near the cap and merge them. In count mode the slot is worth 1998, and in percent mode it is clamped at 100. A guard would add a branch to two writers for a case nobody meets in a party game, and the spec's limit is on what the Host types.
2. **A Count the Host set drifts when Answers later move, and extras that cancel out lose the mark** (Blind Hunter). The spec decides both: "A source that keeps an Answer keeps its `extra`", and the mark shows when `extra ≠ 0`. Changing it means changing the spec under review.
3. **A negative extra merged into an overlapping Group can lower the target** (triage). A (3 keys, set to 1, extra −2) merged into B (2 of the same keys) gives 3 − 2 = 1, which is less than B's own 2. That is the spec's rule ("the survivor's `extra` becomes the sum"), applied to a Count the Host deliberately set below its people. The floor of 1 still holds.
4. **"Ny gruppe" can start with an extra** (Edge Case Hunter and Acceptance Auditor). Ticking every chip of a Group with +4 and pressing "Ny gruppe" carries +4 to the new Group. That is the "emptied source's extra goes to the target" rule from the same paragraph of the spec, which keeps the Host's Count. "Starts at `extra = 0`" describes the new row before the move. Making it explicit would edit the spec.
5. **AC1 says the target is "recomputed from distinct keys"** (Edge Case Hunter). With no extras, which is AC1's case, that is exactly what happens. With extras, AC4 and the Move rule apply.
6. **In a stale tab, a whole-Group move can become a partial move** (Blind Hunter). It needs a second tab to move Answers into the source Group between the first tab's render and its click. The server stays consistent, and the source keeps its remaining Answers and extra. Catching it would need a new parameter on `moveAnswers`.
7. **The "Legg til svar" form does not block the other actions while it saves, and `stale()` does not close it** (Blind Hunter and Edge Case Hunter). The Game lock serialises the writes, so no data is at risk. The worst case is two announcements in a row after two quick saves. Lifting the form's pending state into the parent is more code than the harm is worth.
8. **Percent is offered for an old Board and refused only after "Start spillet"** (Blind Hunter). The spec's Always list prescribes exactly this: refuse with `INVALID_INPUT` and the field message in the Notice. Only the Code Map says "only count mode is offered". The case exists only for Boards locked between the migration and the deploy.
9. **The Count rule accepts "1e2", "0x10" and " 7 "** (Blind Hunter and Edge Case Hunter). Each becomes a whole number from 1 to 999, which is the rule. Nothing harmful gets through.
10. **"Flytt til gruppe" shows a Host-set Count without its mark** (Blind Hunter). The option reads "Ola (4)", a bare number. It does not say "personer", so it does not mislabel the number, and the spec lists only the card, the checkbox name and the announcements.
11. **No limit on how many answers a Host can add** (Edge Case Hunter). Each add is one row in the Host's own Game, under the lock, in *in_review* only. A Host who adds hundreds only clutters their own Review.
12. **An added answer can repeat an existing label** (Edge Case Hunter). Rename already allows two Groups with the same label, and the Host can merge them. Refusing it would be a new rule that no spec asks for.
13. **A typed title that equals the chosen set's name is replaced on a switch** (Edge Case Hunter). The Host would have to type the set's exact name by hand and then switch sets. The result is the new set's name, which is what the switch implies.
14. **No review was recorded for the four stories** (Blind Hunter). This document is that review. `ponytail-review` is still due before the PR, as CLAUDE.md says.
15. **The Team setup Notice and the `/spill/sett` failure Notice are not tested through the client** (Verification Gap, both filed as `defer`). The server refusal for an old Board is pinned, and that case exists only in the window between migration and deploy. `CreateFromSet` reuses `useFormAction` and `createGame`, whose failure path is tested through the form on `/spill`. Neither is worth a new e2e test now.

## Verdict

**Approve.** No high or medium findings, and nothing blocks the merge.

- **Correct and well guarded:**
  - the effective Count is computed in one query and holds through merge, a whole move, a partial move, an emptied Group and the floor of 1;
  - the lock freezes the effective Counts and the respondents before the keys are cleared;
  - percent values come from `getBoard` alone, round half away from zero, are clamped at 100, and cannot divide by zero;
  - a Board without respondents is refused for percent with nothing written;
  - `extra` and `respondents` link nothing, and respondents equal the Answer-set count the Host already sees;
  - both new actions are owner-locked and limited to *in_review*;
  - `/spill/sett` is behind login and sends only the Questions;
  - migrations 0017 and 0018 are additive. The pilot's code passes its integration suite against the new schema on PGlite and on Postgres 17, so `npm run db:migrate` on Neon can run before the merge with no window, unlike 0016.
- **Should be patched before the PR, each a line or a short test:**
  - 1: the two foreign-ID cases in `authz.test.ts`;
  - 2: a fresh snapshot in the AC3 test;
  - 3: the early return for an unchanged Count.
- **Smaller items:**
  - 4: three small tests;
  - 5 and 6: documentation and test titles;
  - 7: deferred unless Review should work on a phone.
