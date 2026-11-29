---
title: 'Story 8.7: Shared Invite link for a group chat'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: '16e3c6f'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/.docs/implementation-artifacts/epic-8-context.md'
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Problem:** Testing the pilot on 2026-11-29, the Host sent one Invite link to a group chat and found that it does not work: «poenget er at jeg sender samme link til en gruppechat. dette funker ikke nå». One Invite link maps to one Answer set (PRD FR-5 to FR-9, AD-7, AD-8). `submission` is keyed by `token_hash`, so a second person opening the same link on another device has no edit secret, sees an empty form, and their submit replaces the earlier set. In a group chat only the last Answer set survives.

**Approach:** Add a second kind of Invite link, the *shared Invite link* ("felles lenke"), beside the personal links, which keep their exact behaviour and tests. A shared link takes one Answer set per device: a submit without a matching edit secret adds a new set, a submit with this device's edit secret updates this device's set. The edit-secret mechanism of AD-8 is reused unchanged in the browser. `submission` gets its own random `id`, and `token_hash` becomes a non-unique foreign key. A Game holds at most 50 Answer sets in all.

## Boundaries & Constraints

**Always:**
- Personal links: unchanged. At most one Answer set per personal link, enforced in `collection.submit` under the Game lock: an update by `token_hash` first, an insert only when nothing was updated. A submit from a device without the secret still replaces the set and its secret (FR-7 as amended 2026-11-21).
- Shared links: `invite_link.shared = true`. A submit updates the set whose `(token_hash, edit_secret_hash)` matches; otherwise it inserts a new set. `openInviteLink` returns `answers` only for that match, so opening without the device's secret, the Host's own opening included, shows an empty form (FR-7, FR-12).
- Cap: `ANSWER_SETS_MAX = 50` per Game, over all links, in `src/lib/limits.ts`. Only a new set counts; changing an existing set is never refused by the cap. Over the cap: `ANSWER_SET_CAP_REACHED`, "Spillet tar ikke imot flere svar. Si fra til den som delte lenken." (amended after the review: the number went, see Review fixes), shown on the answer form; nothing is written. Shared links count toward the existing 50-link cap like any link.
- Creating: the Invite-link panel on the Game page gets a primary "Lag felles lenke" button above the personal links, which keep the "Antall lenker" field and a secondary "Lag lenker" button. One line says the difference. In *draft* both go through the existing "Åpne innsamlingen?" dialog (FR-5); in *collecting* both create at once. The new link shows once in the existing OnceLinkList; only the hash is stored. Several shared links may be made.
- Progress (FR-8): when the Game has at least one active shared link, ProgressCount reads "K svar mottatt" without "av N"; below three it still reads "færre enn 3 svar mottatt". Without a shared link it is unchanged.
- Revoke (FR-9) of a shared link deletes the link, cascades to all its Answer sets, and returns one shared replacement, shown once. The dialog text is the same for every link and never reveals a count: "Alle svar som er sendt inn via den, slettes. Du får én ny lenke, som vises bare én gang." A revoked shared link responds as unknown.
- Close (FR-10, AD-9): unchanged. Close reads every submission of every link of the Game, draws a fresh Contributor key per set and Question, shuffles, inserts in one statement, and deletes every link (submissions cascade). The three-set rule counts Answer sets.
- Anonymity (FR-11 to FR-13): the epic 3 tests stay green, and a new test closes a Game with one shared link and several sets and finds nothing linkable.
- Bokmål, "du" form, no exclamation marks, short copy. Ponytail `full`; impeccable Operate mode; WCAG 2.1 AA.

**Never:**
- No change to the browser's edit-secret storage (AD-8), the `/svar` shell (AD-7) or the close transaction.
- No count, kind or per-link state in any Participant response, and no count in the revoke warning.
- No new route, table or Host setting. No name, label or contact detail against a link.
- Do not touch `.logs/`, `wiki/`, `prompting/`, `refleksjonsrapport.md`.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Two phones, one shared link | phone A and phone B submit without a stored secret | two Answer sets; progress counts both | — |
| Same phone edits | phone A submits again with its stored secret | A's set is updated, still two sets | — |
| Reopen on the same phone | A opens the link with its secret | A's Answers pre-filled | — |
| Host opens the shared link | no secret on the Host's device | empty form, like an unused link | — |
| Personal link, second device | no secret | replaces the one set (unchanged) | — |
| 51st Answer set | 50 sets in the Game, a new device submits | `ANSWER_SET_CAP_REACHED` on the form, nothing written | an existing set can still change |
| Revoke a shared link | link with any number of sets | link and all its sets deleted; one shared replacement shown once | pasted link not active → inline `LINK_UNKNOWN`; 50 links issued → `LINK_CAP_REACHED` before anything changes |
| Close | three sets on one shared link | Game moves to *grouping*; nine Answers, nine Contributor keys; no link or set remains | fewer than three sets → `TOO_FEW_ANSWER_SETS` |

</intent-contract>

## Code Map

- `src/server/db/schema.ts` -- `invite_link.shared boolean not null default false`; `submission.id uuid primary key default gen_random_uuid()`, `token_hash` a non-unique FK (ON DELETE CASCADE), unique index `submission_token_hash_edit_secret_hash_key` on `(token_hash, edit_secret_hash)`, which serves the device lookup, the cascade and the joins by link.
- `drizzle/0016_wet_wallflower.sql` -- the migration. drizzle-kit cannot name the old primary key, so the generated file was completed with `DROP CONSTRAINT "submission_pkey"` (Postgres' name for the inline key of 0005). Existing rows get a random id from the column default.
- `src/server/collection/index.ts` -- `createInviteLinks` takes `shared`; `issueLinks` stores the kind; `revokeInviteLink` looks up the pasted link's kind before issuing the replacement (cap still before link) and returns `{ link, shared }`; `progress` counts distinct links and every set and returns `shared`; `findLink` replaces `linkExists` and returns the kind; `submit` does update-then-insert under the Game lock, with the cap check before the insert.
- `src/lib/limits.ts`, `src/lib/errors.ts`, `src/lib/invite-link.ts` -- `ANSWER_SETS_MAX`, `ANSWER_SET_CAP_REACHED` and its message, `shared` in `createInviteLinksSchema` (default `false`).
- `src/components/InviteLinkPanel.tsx` -- the two creation paths; each failure belongs to the button that caused it, because both draft dialogs stay mounted.
- `src/components/OnceLinkList.tsx` -- `shared` prop: "Del lenken bare med gruppa, for alle som har den, kan svare." instead of "Send én lenke til hver deltaker."
- `src/components/RevokeLinkPanel.tsx` -- shows the replacement with its kind; the warning now says "Alle svar som er sendt inn via den, slettes."
- `src/components/ProgressCount.tsx`, `src/app/spill/[id]/page.tsx`, `src/app/spill/[id]/actions.ts` -- the `shared` flag and the revoke result type.
- The answer form (`AnswerForm.tsx`) needed no change for the cap: an unknown error code already shows its message in the form's notice, and the stored edit secret already goes along with every submit. After the review it keeps the edit secret in a `useRef` as well, for browsers that block storage, and its helper line was reworded (see Review fixes).

## Tasks & Acceptance

**Execution:**
- Docs -- PRD §0, §1.1, §3, §4.3 FR-5 to FR-9, §9.1, §11 ("Amended 2026-11-29, Story 8.7") + `./scripts/sync-brief.sh`; spine AD-7, AD-8, Conventions (DB naming) and the data diagram; EXPERIENCE.md rows; epics.md Story 8.7; sprint-status; epic-8-context.
- Schema, migration, `collection`, limits and errors.
- UI: Invite-link panel, OnceLinkList, revoke panel, ProgressCount.
- Tests: integration in `tests/integration/collection.test.ts` and `tests/integration/anonymity.test.ts`, updated shapes in `host-view.test.ts` and `invite-links.test.ts`; e2e in `tests/e2e/progress.spec.ts`; the revoke text in `tests/e2e/revoke.spec.ts`; `tests/TRACE.md`; `tests/manual/anonymity-audit.md`.
- README: the known limit in the anonymity section, and how to create a shared link.

**Acceptance Criteria:**
- AC1 (FR-5 · integration): Given a draft Game with Questions, when the Host creates a shared link, then Collection opens, one link is returned and stored as a hash with `shared = true`, and another shared link can be made in *collecting*.
- AC2 (FR-6, FR-7 · integration): Given one shared link, when two devices submit, then two Answer sets exist; when the first device submits again with its secret, its set changes and there are still two; opening with either secret returns that device's set, and opening with no or a wrong secret returns no Answers.
- AC3 (FR-7 · integration): Given a personal link in a Game that also has a shared link, when a second device without the secret submits, then the one set is replaced, as before.
- AC4 (Story 8.7 · integration): Given 50 Answer sets in a Game, when a new device submits on a shared or a personal link, then `ANSWER_SET_CAP_REACHED` comes back with the exact message and nothing is written; an existing set can still change.
- AC5 (FR-8 · integration): Given an active shared link, then progress returns `shared: true` and every set, and the Game page reads "færre enn 3 svar mottatt" and then "4 svar mottatt" with no "av N"; a Game with only personal links keeps "K av N".
- AC6 (FR-9 · integration): Given a shared link with three sets, when the Host revokes it, then all three sets are gone, the replacement is shared and shown once, and the old link is unknown.
- AC7 (FR-10, FR-13, AD-9 · integration): Given three sets on one shared link, when the Host closes, then nine Answers with nine Contributor keys exist and no link or set remains; after close no table holds a shared Token, an edit secret, a hash of either, a changed set's old text or a revoked set, and every key stays under one Question.
- AC8 (FR-5 to FR-8, FR-10, NFR-6 · e2e): Given a Host who creates a shared link in *draft*, when three browser contexts submit through it and one of them reopens it, sees its own Answer and changes it, then the Game page reads "3 svar mottatt" and close works; axe finds no serious violation on the panel.

## Design Notes

- **Why update-then-insert, not a partial unique index.** Postgres cannot put a partial index on `submission` that depends on `invite_link.shared`. Every submit already holds the Game row lock (`lockForMutation`), so an update by `token_hash` followed by an insert only when nothing was updated is serialised per Game and needs no extra column.
- **The cap is per Game, not per link.** A shared link alone could otherwise collect any number of sets. 50 matches the link cap and the largest Game the architecture costs for Grouping.
- **Copy.** Panel line: "En felles lenke deler du i gruppechatten, og alle svarer via den. Personlige lenker sender du til én og én." Draft dialog for a shared link: "Spørsmålene låses når du lager lenken, og kan ikke endres etterpå."
- **Pilot.** ~~The Neon database needs `npm run db:migrate` before this branch is merged, so the deployed code never meets the old `submission` key.~~ *Corrected after the review (bmad 1, ponytail 5):* there is no safe order. The code deployed before the merge does `ON CONFLICT (token_hash)`, which needs a unique constraint on `token_hash` alone, and 0016 drops it, so every Participant submit fails with Postgres error 42P10 between the migration and the new deploy. The new code fails against the old schema, since `invite_link.shared` and `submission.id` are missing. So `npm run db:migrate` on Neon (with `DATABASE_URL_UNPOOLED`) and the merge to `main`, which deploys, must run back to back at a time when nobody is answering, and the pilot is checked as soon as the deploy is live. A rollback after the merge needs a forward fix, not a revert: the migration has no down path, and once a shared link holds two sets under one `token_hash`, the old submit fails too. A group member runs it; the AI developer does not. `tests/manual/checklist.md` ("How to migrate the pilot") says the same for any migration like this one.
- **Known limit.** On a shared link duplicates are prevented per device, not per person: one person can answer twice from two browsers, and anyone holding the link can answer. The README and PRD §1.1 say so, and the OnceLinkList tells the Host to share it only with the group.

## Verification

**Commands:**
- `npx prettier --check . && npm run lint && npm run typecheck && npm run test` -- green before every commit.
- `npx drizzle-kit check` -- clean.
- `npm run test:e2e` -- green at the end.

## Spec Change Log

- 2026-11-29: `tests/e2e/questions.spec.ts` read the Questions right after a reload without waiting. With the larger Invite-link panel the streamed page content arrived after the load event, so the test saw an empty editor four times out of four; with the old panel it passed. The three reads after a reload now use `expect.poll`, like the reads earlier in the same test. No product behaviour changed.
- 2026-11-29: the revoke warning changed from "Alt som er sendt inn via den, slettes." to "Alle svar som er sendt inn via den, slettes.", so it also reads right for a shared link with many Answer sets.
- 2026-11-29, after the three reviews: the cap message no longer states a number, since the Never list forbids a count in any Participant response. The AC4 text, PRD wording (none, the PRD says "a message"), EXPERIENCE.md, epics.md and TRACE follow. The deploy note under "Pilot" had the wrong order and is corrected. The answer form changed after all (edit secret fallback, helper line). epics.md Story 8.7 now carries the same eight ACs as this spec. Details under "Review fixes".

## Review Triage Log

Reviews (`bmad-code-review`, `ponytail-review`, impeccable critique) are run separately by the orchestrator before the PR. Their results and the fixes are under "Review fixes" below.

## Review fixes

Fix round on 2026-11-29, on `epic-8-felles-lenke`, after `bmad-code-review` (`reviews/story-8-7-bmad-code-review.md`), `ponytail-review` (`reviews/story-8-7-ponytail-review.md`) and the impeccable audit (`reviews/story-8-7-impeccable-audit.md`). Each finding was checked against the code before it was changed. The reports were committed unchanged in `2502664`.

| Finding | Result | Commit |
|---|---|---|
| bmad 3, ponytail 1, impeccable M1: two create buttons could run at once and the second result hid the first batch of links | Fixed. `create()` returns while a call is pending, and the idle button is `aria-disabled` with its own label kept (not `pending`, which would hide the label). An e2e test delays the POST by 1.5 s, force-clicks the other button and sees one POST and one list; it fails without the guard. | `3f5c6a2` |
| bmad 2: without storage every resubmit on a shared link added a set | Fixed. The edit secret is also kept in a `useRef` for as long as the page is open. The shared-link e2e has a fourth browser with `localStorage` blocked that submits, uses "Se eller endre svarene" and changes its Answer: "4 svar mottatt", and 5 without the fallback. A reload without storage still starts fresh, the documented per-device limit. | `cc4f596` |
| bmad 4: no test sends concurrent submits | Fixed. Three integration tests with `Promise.all`: two first submits on one personal link leave one row, two on one shared link leave two, and 48 sets plus three new give 50 and one `ANSWER_SET_CAP_REACHED`. PGlite has one connection and runs them in turn. On Postgres 17 (the CI job's setup, run locally in a container) they run at once, and with `lockForMutation` removed from `submit` the personal and cap tests fail three runs out of three, so CI's Postgres job is what proves the lock. | `3e41f4c` |
| ponytail 3: revoke read the link, then deleted it | Fixed. One `delete … returning({ shared })`; the cap still throws inside `issueLinks` before `LINK_UNKNOWN`, and the transaction rolls the delete back. Every revoke test passes on PGlite and Postgres. | `6f6f03c` |
| ponytail 2: three test blocks repeated other tests | Fixed. Removed the personal-only "K av N" test (the progress tests and six `toEqual`s assert it), the close test with three sets on one shared link (the anonymity describe closes four), and the `xmin`/`cmin` lines in the shared anonymity test (the 45-row test checks the same close code). TRACE points to the remaining tests. | `6f6f03c` |
| bmad 5, impeccable S2: the cap message gave a Participant a count and no way out | Fixed as the group chose: "Spillet tar ikke imot flere svar. Si fra til den som delte lenken." AC4, EXPERIENCE.md, epics.md and TRACE follow. | `546c9ef`, `6e0e13b` |
| impeccable S3: the Host had no sign that sets were refused at 50 | Fixed. ProgressCount adds the static line "Spillet tar ikke imot flere svar." at 50; the count is exact from three anyway. Integration test on the Game page HTML. | `546c9ef` |
| impeccable S1: the answer form's helper line was wrong for a shared link | Fixed. "Utkastet lagres bare på denne enheten. Svarene du sender, kan du bare se og endre herfra." is true for both kinds, since the form may not know the kind. The EXPERIENCE.md rule and both wireframe columns follow. | `546c9ef`, `6e0e13b` |
| impeccable N4: the close gate said "Lag flere lenker" with a shared link | Fixed. With an active shared link it ends "Del lenken med flere, vent litt, eller slett spillet."; the server's `TOO_FEW_ANSWER_SETS` message is unchanged. Integration test on the Game page HTML. | `546c9ef` |
| impeccable S4: two primary buttons in *collecting* | Fixed. "Lag felles lenke" is primary only in *draft*; in *collecting* both create buttons are secondary. The e2e checks the class. | `1a74a60` |
| impeccable N2: relabel the personal controls? | Not relabelled, as the audit advised. The paragraph is split, so "Personlige lenker sender du til én og én." sits right above "Antall lenker". | `1a74a60` |
| impeccable N1: plural copy for one link, and the hard-to-read shared sentence | Fixed. With one link the list reads "Kopier lenken nå", "…lagrer vi ikke lenken, så den kan ikke vises igjen.", "Jeg har kopiert lenken" and a singular leave warning. The shared sentence is "Del lenken bare med gruppa. Alle som har den, kan svare." E2e locators for the done button match both forms; the shared and revoke tests assert the singular exactly. | `1a74a60` |
| bmad 6, impeccable N3: focus went to the personal count field after a shared link | Fixed. After "Jeg har kopiert lenken" for a shared list focus returns to "Lag felles lenke" (the panel's first button); the e2e checks it. | `1a74a60` |
| bmad 7: shared UI paths untested | Fixed. An aborted shared create in *draft* (notice in the shared dialog) and in *collecting* (focused alert under the shared button, no link); revoking a shared link in the UI gives a shared replacement without "Send én lenke til hver deltaker."; `sharedGame` asserts `toHaveLength(1)` (AC1). | `3e41f4c`, `1a74a60` |
| bmad 8, ponytail 4: documents out of step | Fixed. epics.md Story 8.7 has the spec's eight ACs, and 8.7 is in the coverage rows for FR-6, FR-10 and FR-13. EXPERIENCE.md full stop. PRD §1 Vision mentions the shared link, §0 lists §1 and §1.1 as amended, `PRD.md` synced. TRACE: `shared: false` in the revoke and progress shapes and the Story 2.6 draft shape, `findLink` for `linkExists`, also in the test comment at `collection.test.ts`. | `6e0e13b` |
| bmad 1, ponytail 5: the deploy note had the wrong order | Fixed in the spec (Design Notes, "Pilot", and "Before merge") and in `tests/manual/checklist.md`, "How to migrate the pilot": migrate on Neon and merge back to back at a quiet time, check the pilot, fix forward. The README does not describe migrating the pilot, so it is unchanged. The PR text gives the exact steps. | `6e0e13b` |
| bmad 9: the cap refusal is not tested on the answer form | Deferred, as the report advises. The form's generic failure path is covered by other codes, and reaching the cap in e2e needs 50 seeded sets. | — |

No finding was rejected. Gates after the last code commit: `npx prettier --check .`, `npm run lint` and `npm run typecheck` clean; `npm run test` 844 passed and 1 skipped; `npm run test -- tests/integration` on Postgres 17 489 passed and 5 skipped; `npx drizzle-kit check` clean; `npm run test:e2e` 108 of 108.

## Auto Run Result

Status: done

**Summary.** A Host can now make a shared Invite link ("Lag felles lenke") and send it to a group chat. Each device that submits through it gets its own Answer set and can reopen and change it; a device without its edit secret, the Host included, gets an empty form. Personal links behave exactly as before. A Game takes at most 50 Answer sets. With a shared link active, the count reads "K svar mottatt" without "av N". Revoking a shared link deletes all its sets and gives a shared replacement. Close is unchanged.

**Files.**
- `src/server/db/schema.ts`, `drizzle/0016_wet_wallflower.sql` (+ snapshot and journal) -- `invite_link.shared`, `submission.id`, unique index on `(token_hash, edit_secret_hash)`.
- `src/server/collection/index.ts` -- `shared` on create, kind-preserving revoke, progress with `shared`, update-then-insert submit with the cap.
- `src/lib/limits.ts`, `src/lib/errors.ts`, `src/lib/invite-link.ts` -- `ANSWER_SETS_MAX`, `ANSWER_SET_CAP_REACHED`, `shared` in the create schema.
- `src/components/InviteLinkPanel.tsx`, `OnceLinkList.tsx`, `RevokeLinkPanel.tsx`, `ProgressCount.tsx`, `src/app/spill/[id]/page.tsx`, `actions.ts` -- the UI.
- Tests: `tests/integration/collection.test.ts` (8 new), `tests/integration/anonymity.test.ts` (2 new), shape updates in `host-view.test.ts` and `invite-links.test.ts`; `tests/e2e/progress.spec.ts` (1 new), `revoke.spec.ts`, `questions.spec.ts`; `tests/TRACE.md`; `tests/manual/anonymity-audit.md`.
- Docs: PRD (§0, §1.1, §3, §4.3, §9.1, §11) and `PRD.md`, spine (AD-7, AD-8, Conventions, diagram), EXPERIENCE.md, epics.md (Story 8.7), epic-8-context, sprint-status, README.

**Verification.** `npx prettier --check .`, `npm run lint`, `npm run typecheck` and `npm run test` (843 passed, 1 skipped) before every code commit; `npx drizzle-kit check` clean. `npm run test:e2e` passed 107 of 107 at the end. Screenshots of the draft panel at 360 and 1280 px, the OnceLinkList for a shared link and the collecting page were inspected.

**Before merge.** ~~The pilot's Neon database needs `npm run db:migrate` (migration 0016) before this branch is deployed.~~ Corrected after the review: migrate and merge back to back at a quiet time, check the pilot, and fix forward if it fails (see Design Notes, "Pilot"). A group member runs it.

**Residual risks.** Duplicates on a shared link are prevented per device, not per person, as documented. The participant flow diagram (`docs-assets/diagrammer/deltakerflyt.png`) still shows only a personal link. The personal-link controls keep the labels "Antall lenker" and "Lag lenker", which many tests name; the line above them says what personal links are.
