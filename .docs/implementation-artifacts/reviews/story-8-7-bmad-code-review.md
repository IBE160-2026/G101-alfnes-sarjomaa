# Story 8.7 code review (bmad-code-review)

- **Date:** 2026-11-29
- **Scope:** `git diff main...epic-8-felles-lenke`, which covers Story 8.7 (Shared Invite link for a group chat). Six commits, from `f670972` to `62b144a`, on the merge base `16e3c6f` (the spec's `baseline_revision`).
  - 32 files changed, +2,209/-170.
  - The reviewers read the whole diff except `drizzle/meta/0016_snapshot.json` (1,243 generated lines): 2,042 lines, about 148 kB. The snapshot was checked separately in triage (see "Verified clean").
- **Mode:** `full`. The diff was checked against:
  - `spec-8-7-shared-invite-link-for-a-group-chat.md`, including its Always/Never lists, ACs, Spec Change Log and residual risks. The spec asks for this follow-up review (`followup_review_recommended: true`);
  - `epic-8-context.md` and Story 8.7 in `epics.md`;
  - the PRD: FR-5 to FR-9 as amended on 2026-11-29, FR-10 to FR-13, and §11;
  - `ARCHITECTURE-SPINE.md`, with AD-7 and AD-8 as amended, and AD-9 and AD-10 as they stand;
  - the 2026-11-29 amendments in `EXPERIENCE.md`.
- **Layers:** Blind Hunter, Edge Case Hunter, Verification Gap and Acceptance Auditor. All four completed and none failed.
- **Focus asked for by the orchestrator:**
  - anonymity (FR-11 to FR-13, AD-7 to AD-10): whether the Host or a database reader can link Answers to a link or to each other, before or after close, and whether anything reveals counts on revoke;
  - race conditions in submit: concurrent first submits from two devices on one shared link, the cap of 50 under concurrency, and a personal link that must still hold one set;
  - the hand-edited migration `drizzle/0016_wet_wallflower.sql` on PGlite and on real Postgres: the constraint name `submission_pkey`, and the existing data on the pilot;
  - whether personal-link behaviour is truly unchanged.
- **Triage:**
  - Every claim was checked at the cited lines, and past the diff where needed: `src/server/collection/index.ts` (whole file, including `close`), `src/server/games` (`lockForMutation`), `src/server/db/schema.ts`, `drizzle/0005_shallow_dakota_north.sql`, `src/components/AnswerForm.tsx`, `InviteLinkPanel.tsx`, `Button.tsx`, `RevokeLinkPanel.tsx`, `OnceLinkList.tsx`, `src/lib/invite-link.ts` (`readLinkStore`, `writeLinkStore`), `tests/integration/collection.test.ts`, `tests/integration/anonymity.test.ts`, `tests/e2e/invite-links.spec.ts`, `.github/workflows/ci.yml`, PRD FR-5 to FR-9 and the spine's AD-7 to AD-10.
  - **Migration on real Postgres with existing data:** in a throwaway `postgres:17-alpine` container, migrations 0000 to 0015 were applied, then a Host, a *collecting* Game, three personal links and two Answer sets were inserted, then 0016 was applied. The old code's upsert was also run against the schema before and after 0016.
  - **Snapshot:** `drizzle-kit generate` was run against a copy of `drizzle/` in a scratch directory, so the working copy was not touched.
  - No OpenRouter call was made, and no `.env` file was read.
- **Test run:**
  - `npm run test` (PGlite): 49 files, 843 passed and 1 skipped.
  - `TEST_POSTGRES_URL=… npm run test -- tests/integration` against Postgres 17, as the CI Postgres job does: 27 files passed and 1 skipped, 488 tests passed and 5 skipped.
  - `npx drizzle-kit check`: clean.
  - `npm run test:e2e` was not run. The spec records the author's run: 107 of 107.
- **No fixes were applied.** No source file, story spec, `deferred-work.md` or sprint status was changed. The step-04 write-back to the story file was skipped on purpose, because this run was asked to triage and report only.

## Summary

| Severity | Count | Routing |
|---|---:|---|
| High | 0 | |
| Medium | 2 | 1 decision needed, 1 patch |
| Low | 7 | 5 patch, 1 decision needed, 1 defer |
| Dismissed | 7 | see the last section |

The layers raised 30 findings: Blind Hunter 12, Edge Case Hunter 7, Verification Gap 3 and Acceptance Auditor 8. The Acceptance Auditor also listed seven areas it checked and found in line with the spec. Triage merged findings with the same cause into 9 entries and dismissed 7.

### Verified clean (checked in triage, not only claimed by a layer)

- **The Host cannot read Answers before close (FR-7, FR-12, AD-8).**
  - `openInviteLink` returns `answers` only when both `token_hash` and `edit_secret_hash` match (`collection/index.ts:228-238`). The Host who opens a shared link they hold gets exactly the response of an unused link. The integration test checks no secret, a wrong secret and each device's own secret.
  - `progress` returns only `active`, `issued`, the floored count and the `shared` flag. It never returns a count per link.
  - The revoke response is `{ link, shared }`. `shared` is the kind of the link that the Host pasted, and the owner lock runs first, so a foreign Host learns nothing (AD-5). The dialog text is the same for every link and states no number.
- **Nothing links Answers to a link or to each other after close (FR-13, AD-9, AD-10).**
  - `close` is unchanged. It reads every set through the join, so a shared link with N sets gives N sets. Each set gets a fresh `randomUUID()` per Question, the rows are shuffled across the Game, `invite_link` is deleted and `submission` goes by cascade.
  - The best-effort `VACUUM (FULL, SKIP_LOCKED) submission, invite_link` is unchanged. `VACUUM FULL` also rebuilds the new unique index, so no index page keeps a hash.
  - The new `submission.id` is `gen_random_uuid()` (v4), not time-ordered, and `invite_link.shared` is a flag that does not grow with inserts. `anonymity.test.ts` checks a Game closed through one shared link: no Token, secret or hash in any table, and a fresh key per set and Question.
  - **A database reader before close** can group sets by `token_hash` and see each link's kind. That was already true, since each personal set was keyed by its link. Physical insert order is the same pre-existing exposure, and close removes it. AD-8 makes no stronger claim.
- **Submit is safe under concurrency.**
  - `submit` takes `lockForMutation` without `hostId`, which is `SELECT … FOR UPDATE` on the Game row and does not touch `updated_at`. The update, the count and the insert all run after the lock, in the same transaction. Under Postgres's default READ COMMITTED, each statement after the lock sees the rows that the previous lock holder committed.
  - Two first submits from two devices on one shared link run one after the other, and each inserts its own row.
  - Two first submits on one personal link: the first inserts and the second updates. The link keeps one set, and the last secret wins, as FR-7 says.
  - The cap cannot be overshot, because the count and the insert happen under the same lock. Only an insert is counted, so changing an existing set is never refused.
  - A double submit from one device reuses one secret, because `AnswerForm` writes the secret before the call (`AnswerForm.tsx:220-227`). The second submit updates. The unique index on `(token_hash, edit_secret_hash)` is a backstop for the same pair.
  - `close` and `revoke` take the same lock.
  - This is verified by reading the code. No test exercises it (finding 4).
- **Migration 0016 works on PGlite and on Postgres 17, with existing data.**
  - `0005_shallow_dakota_north.sql` declared `token_hash` with an inline `PRIMARY KEY`, so Postgres and PGlite both named the constraint `submission_pkey`.
  - On Postgres 17 with seeded data, `DROP CONSTRAINT "submission_pkey"` ran. Both existing sets were kept, and each got its own non-null `id`. All three links got `shared = false`. The unique index was built without conflict, because the old primary key guaranteed one row per `token_hash`. The foreign key with `ON DELETE CASCADE` survived.
  - Drizzle's migrator applies pending migrations in one transaction, so a failed statement leaves the old schema.
  - `drizzle-kit generate` against a copy of `drizzle/` printed "No schema changes, nothing to migrate", so the hand-edited SQL, `schema.ts` and `0016_snapshot.json` agree. The CI step "Fail if schema.ts has changes without a committed migration" will pass.
  - Deploy order is a separate risk (finding 1).
- **Personal-link behaviour is unchanged.**
  - Submit on a personal link updates by `token_hash` alone and inserts only when nothing was updated. Under the lock, that is the same result as the old `onConflictDoUpdate`: the set and its secret are replaced.
  - `openInviteLink` is unchanged.
  - `progress` gives the same numbers for a Game without a shared link. `countDistinct` guards against the join's row multiplication, and "K av N" stays.
  - Revoke keeps the order owner lock, then cap, then link. `findLink` is a read before `issueLinks`, and `LINK_UNKNOWN` is thrown after the reservation, so `LINK_CAP_REACHED` still wins, and the throw rolls the reservation back.
  - Every pre-existing integration and anonymity test passes unchanged apart from response shapes (`host-view.test.ts`, `invite-links.test.ts`). The only e2e changes are copy and `expect.poll` in `questions.spec.ts`.
  - **One new effect:** a personal link's first submit can now be refused with `ANSWER_SET_CAP_REACHED`. It can only happen once the Game holds 50 sets, which a personal-only Game cannot reach with its 50-link cap.

## Findings

### Medium

#### 1. The pilot cannot change schema and code at the same instant, and the spec's note gets the order wrong (decision needed)

- **Location:** `drizzle/0016_wet_wallflower.sql:1`; spec `spec-8-7-shared-invite-link-for-a-group-chat.md:128` ("Before merge").
- **Source:** Edge Case Hunter and Blind Hunter. Reproduced in triage.
- **What happens:**
  - The spec says to run `npm run db:migrate` on the pilot's Neon database "before this branch is deployed", so the deployed code never meets the old key.
  - In fact, the code still deployed then meets the new schema. Its `onConflictDoUpdate({ target: submission.tokenHash })` needs a unique constraint on `token_hash` alone, and there is none after 0016.
  - Reproduced on Postgres 17: the old upsert fails with "there is no unique or exclusion constraint matching the ON CONFLICT specification" (42P10). Every Participant submit on the pilot fails as `INTERNAL` until the new build is live.
  - The opposite order breaks too. If the new code is deployed first, every create and submit fails, because `invite_link.shared` and `submission.id` are missing.
  - Rolling back the code after a shared link has stored two sets under one `token_hash` breaks the old submit the same way. The migration has no down path.
- **Why a decision:** the window cannot be closed in SQL. A partial unique index cannot serve the old `ON CONFLICT (token_hash)`. The group has to choose how to run it:
  - (a) Migrate and promote the production deploy back to back, at a time when nobody is answering, and accept a window of a minute or so.
  - (b) Pause the pilot while it runs.
- **Fix:** whichever is chosen, follow it at merge. Note in the PR description that the window exists, and that a rollback after the merge needs a forward fix, not a revert. The spec's note is wrong but is left as history. Fixing the PR text and the procedure is enough.

#### 2. Without working storage, every resubmit on a shared link adds a new Answer set

- **Location:** `src/components/AnswerForm.tsx:220-227` and `:281-283` ("Se eller endre svarene"); `src/lib/invite-link.ts:65-75` (`writeLinkStore` swallows errors).
- **Source:** Edge Case Hunter. Verified in triage.
- **What happens:**
  - `AnswerForm` takes the edit secret only from `localStorage`. When storage is blocked or not kept, `readLinkStore` returns `null` on every call, and `writeLinkStore` fails silently. This happens in Safari with "Block all cookies", and in some in-app browsers that chat apps open links in.
  - So each submit draws a new secret. That includes a submit after "Se eller endre svarene" on the same page, and a retry after a lost response.
  - On a personal link that is harmless, because the set is replaced.
  - On a shared link, each such submit inserts a new set. The person thinks they changed their Answers, but their old set stays too. Their Answers are counted twice in the Count and the Score, and the extra set takes one of the 50 places.
  - README item 10 accepts duplicates "per enhet, ikke per person" across two browsers, but not from one page in one browser.
- **Fix:** keep the secret in a `useRef` as well, and use it when storage returns nothing. For example: `const secretRef = useRef<string>()`, then `const editSecret = stored-valid ?? secretRef.current ?? newEditSecret(); secretRef.current = editSecret;`. That covers every resubmit while the page stays open. A reload without storage still starts fresh, which is the documented per-device limit.

### Low

#### 3. In *collecting*, clicking the other create button while one is pending loses links that are shown only once

- **Location:** `src/components/InviteLinkPanel.tsx:75-79` (`create`) and `:165` (`pending={pending && busy === kind}`).
- **Source:** Edge Case Hunter, Blind Hunter and Acceptance Auditor.
- **What happens:**
  - `Button` refuses a click only when its own `pending` is true (`Button.tsx:57`). The button that was not clicked gets `pending` false, so it stays clickable.
  - Clicking "Lag felles lenke" and then "Lag lenker" before the first response starts two transitions, and `setBusy` moves the spinner to the second button.
  - Whichever result lands last overwrites `setLinks`. The first batch is committed and counts toward the 50-link cap, but it is never shown, and it cannot be revoked, because nobody has the links.
  - On `main` there was one button, and its own `pending` guarded it. So this is a small regression.
- **Fix:** `if (pending) return;` as the first line of `create`.

#### 4. No test sends concurrent submits

- **Location:** `src/server/collection/index.ts:281-306`; `tests/integration/collection.test.ts:1646-1790`.
- **Source:** Blind Hunter, and the orchestrator's focus. Verified in triage: no `Promise.all` around `submit` in any test.
- **What happens:**
  - Before this story, the primary key on `submission.token_hash` made two sets on one personal link impossible.
  - Now only the update-then-insert order under `lockForMutation` prevents it, and the same lock is what keeps the cap at 50. The code is correct today (see "Verified clean").
  - But if the lock were moved, or the order of the statements changed, a personal link could hold two sets and the cap could be overshot, and every test would still pass. The CI Postgres job is the place where a real row lock would be exercised.
- **Fix:** add one integration test with three cases:
  - `Promise.all` of two first submits with different secrets on one personal link: expect exactly one row;
  - the same on one shared link: expect two rows;
  - 48 seeded sets plus three concurrent new submits: expect exactly 50 rows and one `ANSWER_SET_CAP_REACHED`.

#### 5. The cap message gives a Participant a count, against the spec's own Never list (decision needed)

- **Location:** `src/lib/errors.ts:41`.
- **Source:** Blind Hunter, Edge Case Hunter and Acceptance Auditor.
- **What happens:**
  - The spec's Never list says "No count, kind or per-link state in any Participant response". Yet its Always list and AC4 require the exact message "Spillet har allerede fått 50 svar, som er maks. …", and the code follows that text.
  - So a Participant learns that the Game holds 50 sets. On a personal link, the refusal can only come on a first submit, so it also shows that the link has no set yet. The person holding the link knows that already.
  - The disclosure is one bit, and only at the cap. It does not threaten anonymity, but the spec contradicts itself.
- **Choice:** keep the message and record it as an accepted exception in the PR description, or drop the number ("Spillet tar ikke imot flere svar. Svaret ditt ble ikke sendt.") and update the test and EXPERIENCE.md. The first is cheaper and defensible.

#### 6. After a shared link, focus goes to the personal-link field

- **Location:** `src/components/InviteLinkPanel.tsx:182` (`focusNext.current = "field"` after "Jeg har kopiert lenkene").
- **Source:** Blind Hunter.
- **What happens:**
  - `focusNext` sends focus to the first `input` in the panel, which is "Antall lenker".
  - For a shared link, the action started at "Lag felles lenke", above that field. A keyboard or screen-reader user lands on a control that has nothing to do with what they just did, and every shared link created goes this way.
  - The same happens after a shared revoke, though there focus returns to the revoke field, which is correct.
- **Fix:** remember the kind with the links (it is already in `links.shared`). When it is shared, focus the "Lag felles lenke" button: a ref on it, or `querySelector` on its label.

#### 7. The shared-link UI paths have no tests

- **Location:** `tests/e2e/invite-links.spec.ts`, `tests/e2e/revoke.spec.ts`, `tests/e2e/progress.spec.ts:144-215`; `tests/integration/collection.test.ts:1652-1676` (`sharedGame`).
- **Source:** Verification Gap (two gaps, pre-verified), Blind Hunter and Acceptance Auditor.
- **What happens:**
  - **A failed shared create has no test.** The per-button failure routing (`failure.kind`) is new, but only the personal button's failures are tested: the aborted POST and the stale-tab `LINK_CAP_REACHED`. If the `failure?.kind === "shared"` block (lines 196-198) were dropped, a failed shared create in *collecting* would show nothing, and every test would pass.
  - **A shared replacement after revoke has no UI test.** If `shared={link.shared}` were dropped from `RevokeLinkPanel`, the Host would be told "Send én lenke til hver deltaker." for a group-chat link. The integration test checks only the server response, and `revoke.spec.ts` revokes only personal links.
  - **AC1 ("one link is returned") is not asserted.** `sharedGame` takes `links[0]` without checking the length. `inviteLinksIssued === 1` implies it, but does not check the response.
- **Fix:**
  - In `invite-links.spec.ts`, abort the POST after "Lag felles lenke" in *draft* (expect the network message in the dialog) and in *collecting* (expect the focused alert under the shared button, and no `[data-link]`).
  - In the shared e2e in `progress.spec.ts`, revoke the shared link and expect one link and "Del lenken bare med gruppa".
  - In `sharedGame`, add `expect(created.data.links).toHaveLength(1)`.

#### 8. The planning documents do not quite match the spec

- **Location:**
  - `.docs/planning-artifacts/epics/epics-Toppsvar-2026-11-21/epics.md:1604-1660`. Story 8.7 has six ACs, where the spec has eight. epics.md AC3 is the cap, but the spec's AC3 is "personal link in a Game with a shared link". `tests/TRACE.md` cites the spec's numbers, so "(Story 8.7, AC3)" points at different criteria in the two files. epics.md has no criterion for the personal link in a mixed Game, or for "K av N" kept in a personal-only Game. The coverage table adds 8.7 to FR-5, FR-7, FR-8 and FR-9, but not to FR-10 or FR-13, which AC7 cites.
  - `EXPERIENCE.md:258`, the Revoke row. A full stop is missing in "…, shared or personal Confirm → OnceLinkList with one link."
  - `prd.md:26`, §1 Vision. It still says that the Host "sends each Participant a personal Invite link". Line 22 says that only §3 and §4.3 were amended, but the glossary (lines 111 and 113) was amended too, so the Vision is the one passage left.
  - `tests/TRACE.md`, the Story 2.6 line. It still gives the draft progress shape without `shared`.
- **Source:** Blind Hunter and Acceptance Auditor.
- **What happens:** a grader who reads Story 8.7 in `epics.md` and then TRACE finds the same AC number meaning two different things. The other three are one-line consistency slips.
- **Fix:**
  - Align Story 8.7's ACs in `epics.md` with the spec's eight, and add 8.7 to the FR-10 and FR-13 rows.
  - Add the full stop.
  - Give §1 a dated half-sentence ("a personal Invite link each, or one shared Invite link for the group chat").
  - Add `shared: false` to the TRACE line.
  - Run `./scripts/sync-brief.sh` after the PRD edit.

#### 9. The cap refusal is not tested on the answer form (defer)

- **Location:** `src/components/AnswerForm.tsx` (the generic failure branch); `EXPERIENCE.md` ("in the form's notice, draft kept").
- **Source:** Blind Hunter.
- **What happens:**
  - Only the server's return value is tested.
  - No test shows that the form displays `ANSWER_SET_CAP_REACHED` in its notice, keeps the draft, and leaves the stored secret usable for a retry.
  - The spec says `AnswerForm.tsx` needs no change, because the code is passed through the existing failure path.
- **Why deferred:** reaching the cap in e2e needs 50 seeded sets, and the existing generic failure path is already covered by other codes (`COLLECTION_CLOSED`, network). Close it if `AnswerForm`'s error handling is touched again.

## Dismissed

1. **The Host is never told that the cap was hit** (Blind Hunter). Neither the PRD nor the spec asks for it. The page reads "50 svar mottatt", and the brief expects 10 to 30 Participants. Adding a Host notice is new UI that nobody asked for.
2. **"Lag lenker" does not say the links are personal** (Blind Hunter, citing WCAG 2.4.6). The spec keeps the label on purpose and lists it under residual risks. The visible line above the buttons says what personal links are, and the field beside the button is "Antall lenker". Renaming it is a design decision for the impeccable audit, not a defect in this diff.
3. **The cap message's wording** ("50 svar" could be read as single Answers, and "ble ikke sendt" instead of "ble ikke lagret") (Blind Hunter). The spec prescribes the exact text, so the fix would edit the spec under review. The count disclosure in the same message is finding 5.
4. **The server accepts `shared: true` with `count` above 1** (Acceptance Auditor). The spec says "Several shared links may be made", the UI always sends 1, and every link still goes through the 50-link cap. Nothing is harmed.
5. **Migration 0016 never runs against a table with rows** (Verification Gap, filed as `defer`). That was checked by hand in this review, on Postgres 17 with seeded links and sets (see "Verified clean"). A permanent test for a one-time migration is not worth its setup.
6. **axe never runs on the open dialog or the *collecting* panel** (Blind Hunter). This is false. `tests/e2e/invite-links.spec.ts:322` runs axe on the draft panel, the open dialog, the link list and the *collecting* page, and all of them now render both buttons. The shared OnceLinkList differs only in one sentence of the warning.
7. **Revoking a shared link shows, through the progress count, how many sets came through it** (triage, from the orchestrator's focus). From three sets, the count drops by the number of sets deleted. FR-9 already accepts this trade-off for personal links: "the drop in the progress count can reveal that the person had answered, which reveals participation but not content". For a shared link the drop reveals even less, since the link belongs to a group. The warning and the revoke response state no number, as FR-9 and AD-8 require.

## Verdict

**Approve after a decision on finding 1 and a patch for finding 2.** No high findings.

- **Correct and well guarded:**
  - the Host gets an empty form on a shared link and never a count per link;
  - close turns N sets from one link into N anonymous sets and leaves no hash behind;
  - submit is serialised by the Game row lock, so two devices, two first submits on one personal link and the cap of 50 all hold under concurrency;
  - migration 0016 names the right constraint on PGlite and on Postgres 17, keeps existing sets, and matches its snapshot;
  - personal links behave as before.
- **Must be settled before merge:**
  - **1** (decision): choose how to run the migration and deploy on the pilot. Merging to `main` triggers the deploy, so the order must be decided first, and the PR description should say that the window exists.
  - **2** (patch): a `useRef` fallback for the edit secret, so a Participant without storage cannot put a second set on a shared link from the same page.
- **Should be patched before the PR, each a line or a short test:**
  - 3: one guard;
  - 4: the concurrency test;
  - 6: focus after a shared link;
  - 7: the three shared-path tests.
- **Smaller items:**
  - 5 is a choice the group can make in the PR description;
  - 8 is four documentation fixes;
  - 9 is deferred.

## Fixes

Fix round on 2026-11-29, on `epic-8-felles-lenke`. Every finding was checked against the code first. None was rejected. The spec's "Review fixes" section has the details.

| # | Finding | Result | Commit |
|---|---|---|---|
| 1 | Deploy order | Decided: migrate on Neon and merge back to back at a quiet time, check the pilot, fix forward. The spec's note is corrected (the old text is struck through, not deleted), `tests/manual/checklist.md` says the same, and the PR text gives the steps. | `6e0e13b` |
| 2 | Resubmits without storage add sets | Fixed with a `useRef` fallback for the edit secret, and an e2e browser with `localStorage` blocked. | `cc4f596` |
| 3 | Two create calls at once | Fixed: `if (pending) return;` in `create()`, the idle button `aria-disabled`, and an e2e test with a delayed POST. | `3f5c6a2` |
| 4 | No concurrent submit test | Fixed: three `Promise.all` tests. On Postgres 17 they fail without the Game row lock. | `3e41f4c` |
| 5 | Count in the cap message | Decided: the number goes. "Spillet tar ikke imot flere svar. Si fra til den som delte lenken." | `546c9ef`, `6e0e13b` |
| 6 | Focus after a shared link | Fixed: focus returns to "Lag felles lenke". | `1a74a60` |
| 7 | Shared UI paths untested | Fixed: aborted shared create in *draft* and *collecting*, shared revoke in the UI, `toHaveLength(1)` in `sharedGame`. | `3e41f4c`, `1a74a60` |
| 8 | Documents out of step | Fixed: epics.md ACs and coverage rows, the full stop, PRD §1, TRACE shapes. | `6e0e13b` |
| 9 | Cap refusal not tested on the form | Deferred, as recommended. | — |
