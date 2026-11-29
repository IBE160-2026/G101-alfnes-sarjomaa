# Story 8.7 ponytail review

Scope: `git diff main...HEAD` on `epic-8-felles-lenke` (Story 8.7: the shared Invite link for a group chat; six commits from `f670972` to `62b144a`). Context: `spec-8-7-shared-invite-link-for-a-group-chat.md`. Assumed load: the pilot, a handful of Hosts at a time, each with one group chat of 10 to 30 phones that answer within a few minutes of each other, plus one examiner on one laptop and CI. Nothing was changed.

What this change does: A Host can now press "Lag felles lenke" and send one link to a group chat. Each phone that answers through it gets its own Answer set and can reopen and change only its own. Personal links work as before. A Game takes at most 50 Answer sets, the progress count drops "av N" when a shared link is active, and revoking a shared link deletes all its sets and returns a shared replacement. To make this work, `submission` got its own random `id`, `invite_link` got a `shared` flag, and `collection.submit` now updates first and inserts second.

I traced `submit` for a personal and a shared link (new device, same device, wrong secret, revoked link, 50 sets), `openInviteLink`, `revokeInviteLink` (cap before link, kind of the replacement), `progress`, and `close`. I read the migration against `0005`, the schema, `AnswerForm` (where the edit secret is created and stored), the panel's two creation paths, and every caller of what changed: `createInviteLinks` and its schema, `revokeInviteLink` and its result type, `progress` and `ProgressCount`, and the renamed `linkExists`. I compared the new tests with the ones already in `collection.test.ts`, `anonymity.test.ts` and the e2e files, and skimmed the PRD, spine, EXPERIENCE and README changes against the code.

Checked and found clean:

- **Submit is correct and serialised.** Every submit takes the Game row lock (`lockForMutation`, `FOR UPDATE`) before the update, the count and the insert. Revoke and close take the same lock, so a submit cannot insert into a link that was just revoked or into a Game that was just closed, and two phones that submit at once cannot both pass the 50 check. A personal link updates by `token_hash` and still replaces a set from a device without the secret (FR-7). A shared link updates by `(token_hash, edit_secret_hash)` and inserts when nothing matches. Only an insert is counted against `ANSWER_SETS_MAX`, so an existing set can always change.
- **One thing moved from the database into code.** Before, the primary key on `submission.token_hash` made a second set on a personal link impossible. Now only the lock plus update-then-insert keeps that. It is safe today because every writer goes through `submit`. The tests cannot prove the concurrency, since PGlite (the in-process Postgres the tests use) runs one connection. This is a decision in the spec, not a finding.
- **A lost response does not create a second set.** `AnswerForm.tsx:L222-L227` writes the edit secret to storage before the call, so a retry after a lost response carries the same secret and updates the same set.
- **The migration is right.** `DROP CONSTRAINT "submission_pkey"` matches the name Postgres gives the inline key that `0005` created, the table was never renamed, and the volatile default `gen_random_uuid()` gives each existing row its own id. The unique index serves the device lookup and the cascade from `invite_link`.
- **Anonymity holds.** `openInviteLink` is unchanged and returns `answers` only for a matching secret. No Participant response carries a kind or a count. The only new Participant-visible text is the cap message, which names the fixed maximum, not a real count. `submission.id` is random v4. Close is untouched and still shuffles and inserts in one statement. The new sweep test covers shared Tokens, edit secrets, both hashes, a changed set's old text and a revoked set in every table.
- **Revoke keeps its order.** The cap check still comes before the link check, a foreign Host still gets `NOT_FOUND`, the replacement has the kind of the revoked link, and the response is the same whatever the number of sets.
- **Progress is right.** The left join now multiplies rows, and `countDistinct` for `active` plus `count(submission.id)` for the sets handle it. A Game with no links gives `shared: false`.
- **No leftover callers.** Nothing else reads `submission` by primary key (`vacuum.ts` only names the tables), `createInviteLinks` defaults `shared` to `false` for older callers, and the revoke result type is used in `actions.ts` and `RevokeLinkPanel.tsx` only. The added lines hold no `.only`, `.skip`, `TODO`, `console` or debug output, and no new `shortcut:` comment.
- **Accepted limit, not a finding.** Anyone who holds the shared link can fill the 50-set cap with 50 requests that each use a fresh secret. The Host's only remedy is to revoke, which also deletes the real sets. This follows from the documented limit that the link is not tied to a person, the README tells the Host to share it only with the group, and the repo has no rate limit anywhere except login.

## Must fix

None.

## Should fix

1. **Two creation buttons can run at the same time** (`src/components/InviteLinkPanel.tsx:L75-L104, L161-L171`)
   - **What this is:** In *collecting* there is no dialog, so "Lag felles lenke" and "Lag lenker" both call `create()` directly. Each `Button` ignores a click only when its own `pending` prop is true, and the new code gives `pending` to one button only (`pending && busy === kind`).
   - **Problem:** The Host presses "Lag felles lenke" and, before the answer comes back (a second or more on mobile data), presses "Lag lenker". Both calls are saved on the server. The second `setLinks` replaces the first, so the shared link is never shown. It is already counted against the 50-link cap and in "av N". Links are shown only once. Before this story there was one button, and it blocked itself.
   - **Fix:** Start `create` with `if (pending) return;`. One line. Do not pass `pending` to both buttons: `Button` hides its label while pending, and the other button has no pending label.
   - **If we skip it:** A fast double press on the two buttons can lose a link the Host never saw. The window is small, and the Host can make another link, but cannot revoke one they never saw.

2. **Two integration tests repeat what other tests already prove** (`tests/integration/collection.test.ts:L1815-L1822, L1856-L1878`; `tests/integration/anonymity.test.ts:L496-L497`)
   - **What this is:** A test that a Game with only personal links keeps "K av N", a test that three sets on one shared link close, and the `xmin`/`cmin` lines in the new anonymity test.
   - **Problem:** The "av N" markup for personal links is already asserted in `collection.test.ts:L758` and `L784`, `progress.spec.ts:L83-L101` and `close.spec.ts:L139`, and `shared: false` is now asserted in six existing `toEqual` calls. The close test (nine Answers, nine keys, no link or set left) is a smaller copy of the anonymity describe, which closes four sets on one shared link, checks 24 Answers under 12 keys and empty tables, and would throw in `beforeAll` if close counted links instead of sets. The `xmin`/`cmin` checks are the same ones as in the existing 45-row test at `anonymity.test.ts:L309-L310`, on the same unchanged close code.
   - **Fix:** Delete the three blocks, and the matching TRACE sentences (the FR-10 bullet for the close test, and the "only personal links" half of the FR-8 bullet).
   - **If we skip it:** Nothing breaks. About 33 lines to keep in step with the close and progress markup.

## Nice to have

3. **Revoke reads the link, then deletes it** (`src/server/collection/index.ts:L106-L123`)
   - **What this is:** To pick the kind of the replacement, the new code runs `findLink` first, then `issueLinks`, then a separate `delete`.
   - **Problem:** The old code already deleted with `.returning(...)` after issuing. Returning `shared` from the same delete gives the kind without the extra query and without the `tokenHash` variable and the `!tokenHash ||` check. The order of errors stays the same: the cap throws inside `issueLinks` before `LINK_UNKNOWN`, and the transaction rolls the early delete back, which is how this function already undoes its reservation.
   - **Fix:** Delete with `.returning({ shared: inviteLink.shared })`, call `issueLinks(tx, gameId, 1, deleted[0]?.shared ?? false)`, then throw `LINK_UNKNOWN` when `deleted` is empty, and return `shared: deleted[0].shared`.
   - **If we skip it:** Nothing breaks. One more query on a rare action, and a longer function to read.

4. **Test comments and TRACE still use the old names and shapes** (`tests/TRACE.md:L129, L130, L181`; `tests/integration/collection.test.ts:L1095`)
   - **What this is:** TRACE FR-9 still says revoke gives `{ ok: true, data: { link } }` and progress `{ active: 4, issued: 5, submissions: 3 }`. The tests now expect `shared` in both. TRACE L181 and a test comment at `collection.test.ts:L1095` name `linkExists`, which is now `findLink`.
   - **Problem:** TRACE is the document the examiner reads to see what each test proves. These lines now describe tests that no longer match them.
   - **Fix:** Add `shared: false` to the two shapes, and rename `linkExists` to `findLink` in the two places.
   - **If we skip it:** Nothing breaks. A reader greps for a function that is gone.

5. **The live pilot's submits fail between the migration and the deploy** (spec "Before merge", PR description)
   - **What this is:** The spec says to run `npm run db:migrate` on the pilot's Neon database before merging, so the new code never meets the old `submission` key. That order is right.
   - **Problem:** The code that is live until Vercel finishes building `main` still does `ON CONFLICT (token_hash)`. After the migration no unique index covers `token_hash` alone, so every Participant submit on the live pilot fails with Postgres error 42P10 until the new code is up. Opening forms and the Host pages keep working.
   - **Fix:** Add one line to the PR description: migrate, then merge straight away, and expect submits to fail for the minutes in between. Do not run it while someone is answering.
   - **If we skip it:** A Participant who submits in that gap gets an error, and may not know to retry.

Verdict: Ship. Finding 1 is a one-line fix worth doing before the PR. Findings 2 to 5 are optional.

Lean: -38 lines possible (about 33 in repeated tests, about 5 in revoke).

Not checked: the Vitest and Playwright runs (read-only review), the migration on the real Neon database, concurrent submits on a real Postgres (PGlite has one connection), and whether `PRD.md` is in sync with `prd.md` (`scripts/sync-brief.sh` was not run).

## Fixes

Fix round on 2026-11-29, on `epic-8-felles-lenke`. Every finding was checked against the code and tests it names before it was changed. None was rejected.

| # | Finding | Result | Commit |
|---|---|---|---|
| 1 | Two creation buttons can run at the same time | Fixed: `if (pending) return;` first in `create()`. The idle button gets `aria-disabled` rather than `pending`, so its label stays, as the review warned. E2e test with a delayed POST. | `3f5c6a2` |
| 2 | Duplicate integration tests | Fixed: the three blocks are gone and TRACE points to the tests that remain. | `6f6f03c` |
| 3 | Revoke reads, then deletes | Fixed: one `delete … returning({ shared })`. The order of errors is unchanged. | `6f6f03c` |
| 4 | Stale names and shapes in TRACE and a test comment | Fixed: `shared: false` in the shapes, `findLink` for `linkExists`. | `6e0e13b` |
| 5 | Pilot submits fail between migration and deploy | Fixed in the spec, the manual checklist and the PR text: migrate and merge back to back at a quiet time, then check the pilot. | `6e0e13b` |

Net result in `tests/` for 2: 31 lines removed from `collection.test.ts` and 7 from `anonymity.test.ts`. The new concurrency and UI tests from the other two reviews add more than that back.

## Second pass (final diff, before PR)

Scope: `git diff main...HEAD` on `epic-8-felles-lenke` at `b79ebc3`, after the fix round `3f5c6a2..07bfcf3`. A fresh read of the final code, not of the first report. Same assumed load: the pilot, a few Hosts, one group chat of 10 to 30 phones each, one examiner and CI. Nothing was changed. This section is the only edit, and it is not committed.

What this change does: A Host can make one shared Invite link for a group chat, and each phone that answers through it gets its own Answer set. A Game takes at most 50 Answer sets, the count drops "av N" when a shared link is active, and revoking a shared link deletes all its sets and returns a shared replacement. The fix round added a guard against two creation buttons running at once, a fallback that keeps the edit secret while the page is open, a one-statement revoke, concurrency tests, and copy changes.

I ran `npm run test`: 49 files passed, 844 tests passed, 1 skipped (845). The skip is the older `it.skipIf(onPostgres)` at `tests/integration/collection.test.ts:L1364`, not new in this branch. `npm run typecheck` and `npm run lint` are clean. The added lines hold no `.only`, `.skip`, `TODO`, `console` or `debugger` in code.

Checked and found clean, one by one, for the fix commits:

- **Double-create guard** (`src/components/InviteLinkPanel.tsx:L81-L83, L174-L176`). `create()` returns first when `pending` is true. Both buttons share one `useTransition`, and each click is its own browser event, so React has already re-rendered with `pending = true` before a second click arrives. The idle button gets `aria-disabled`, not `pending`, so it keeps its label. `Button` blocks only on its own `pending` prop, so a click on the `aria-disabled` button still runs `onClick`, and the guard in `create()` is what stops it. That is the right place. In the draft dialogs only one dialog is open at a time, so the guard is not needed there and does no harm. The shared button always sends `count: 1`, so the `fieldErrors.count` branch (L103-L108) cannot fire for it. At the 50-link cap the server answers `LINK_CAP_REACHED`, which is not a field error, and the failure notice shows under the right button.
- **Failure notice per button** (L42-L43, L114-L119, L206-L208, L239-L241). `failure` carries its kind, so only one `Notice` renders at a time and the single `noticeRef` is always the right one. `beforeOpen` clears it when a dialog opens again.
- **Edit secret fallback** (`src/components/AnswerForm.tsx:L113-L115, L226-L231`). Order is stored secret, then `secretRef`, then a new secret, and the result is written back to the ref before the call. With working storage the first submit stores the secret, so the ref and the store agree. With blocked storage the ref keeps one secret for the life of the page, so a second submit updates the same set. The token cannot change under a mounted form, because `InviteLinkView.tsx:L55` reloads the page on `hashchange`. A reload with blocked storage still gives a new secret and so a new set. That is the documented limit (README, point 10).
- **Revoke with `delete … returning`** (`src/server/collection/index.ts:L103-L125`). The delete returns `shared`, `issueLinks` runs with that kind, and `LINK_UNKNOWN` is thrown when nothing was deleted. The cap error still comes from `issueLinks` before `LINK_UNKNOWN`. Both throws roll the transaction back, so the early delete is undone at the cap, as the old reservation was. A foreign Host still gets `NOT_FOUND` from the lock first. The delete is scoped by `gameId`, so a link of another Game is never touched. Without `noUncheckedIndexedAccess`, TypeScript types `deleted` as always set, so `deleted?.shared` and `!deleted` look odd, but both are right at runtime and lint accepts them.
- **Submit** (L278-L308). Lock, link lookup, update, count, insert, all in one transaction. A personal link updates by `token_hash` only and still replaces from a device without the secret (FR-7). A shared link updates by `(token_hash, edit_secret_hash)`. The cap throws only on the insert path, after the update matched nothing, so nothing is written on refusal and an existing set can always change. READ COMMITTED gives each statement a fresh snapshot, so the second of two serialised submits sees the first one's row.
- **Progress** (L139-L162). `countDistinct` for links and `count(submission.id)` for sets are right after the join multiplies rows, and `bool_or` gives `shared`. A shared link is always replaced by a shared link, so the flag cannot turn off by a revoke.
- **Copy and counts.** `OnceLinkList` picks singular or plural from `links.length === 1`, and its effect depends on `one`, which is stable for the life of the list. `ProgressCount` shows the cap line only at exactly 50 sets, and the count is already exact from three. `TOO_FEW_ANSWER_SETS_SHARED` is used only when fewer than three sets exist. The form helper line no longer says that a second device replaces the first set on a personal link. EXPERIENCE records why (the form cannot tell the kinds apart without leaking the kind) and README point 8 carries the warning. That is a decision, not a finding.
- **Migration and schema.** Unchanged since the first pass. The new unique index starts with `token_hash`, so it also serves the join and the cascade.
- **PR text.** Its numbers match this run (844 passed, 1 skipped). Its other numbers (Postgres 489, e2e 108) were not re-run here.

## Must fix

None.

## Should fix

1. **The concurrency test for a shared link cannot fail when the lock is removed** (`tests/integration/collection.test.ts:L1807-L1814`; `tests/TRACE.md:L76`)
   - **What this is:** The fix round added three tests that send submits at the same time. On PGlite (one connection) they run one after another. On the CI Postgres job they run for real, and the PR text and TRACE say they fail without the Game row lock.
   - **Problem:** That is true for two of the three. The "two concurrent first submits on one shared link leave two sets" test sends two different new secrets (`newToken()` per call). With no lock, both updates match nothing, both inserts pass the count, and the result is still two sets, so the test passes either way. The real shared-link race is one device sending twice with the same secret, for example two tabs in one browser or a retry that overlaps. Without the lock, both inserts then use the same `(token_hash, edit_secret_hash)`, and the second one hits the unique index and fails with an internal error. With the lock, the second submit updates the first one's set. No test covers this.
   - **Fix:** In that test, create one secret and send both submits with it. Expect both to be `ok` and `setsOf(token)` to have length 1. Rename the test to say "with the same secret leave one set". Change the TRACE sentence at L76 to say "the same on one shared link with one secret leaves one set". It is the same number of lines.
   - **If we skip it:** Nothing breaks today, because the lock is there and the other two tests would catch its removal. A later change to the lock or the unique index would not be caught for the shared link, and the TRACE and PR text claim more than the test proves.

## Nice to have

None.

Verdict: Ship. No code change is needed. Finding 1 is a two-line test fix and is optional before the PR.

Lean: no lean findings. The fix round removed what the first pass named, and added nothing that the requirements do not need.

Not checked: the Playwright e2e suite, the CI Postgres job (not run here, so the concurrency tests ran only on PGlite), the migration on the real Neon database, and whether `PRD.md` matches `prd.md` (`scripts/sync-brief.sh` was not run).
