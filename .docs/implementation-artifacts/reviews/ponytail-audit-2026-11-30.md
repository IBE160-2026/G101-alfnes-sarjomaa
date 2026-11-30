# Ponytail audit of the whole repo, 2026-11-30

Scope: `main` at `e059e72` (epics 1 to 10 merged through PR #26, plus the documentation and report commits of 30 November), five days before the hand-in on 5 December. The previous audit is [`ponytail-audit-2026-11-24.md`](ponytail-audit-2026-11-24.md). This one looks hardest at what an examiner will hit: the README, `npm install` and `npm run demo` on a clean machine without keys, the tests, security, anonymity (FR-11 to FR-13), and what goes into the hand-in zip.

The work was split into three read-only slices, and each finding below was checked again against the code before it was kept:

1. Server, security and anonymity: every server action and route, `src/lib` validation, migrations `0015` to `0018`, `next.config.ts`, `vercel.json` and `env.ts`.
2. UI, i18n and the landing page: components, pages, both dictionaries, and the Stageshow kit and its CSS.
3. Hand-in and README: the zip from `scripts/make-zip.sh` was unpacked into an empty folder and run as an examiner would. That copy got `npm ci`, `npm run demo`, `npm run build`, `npm start`, `judge:eval`, `judge:smoke`, `sync-brief.sh` and `npm run test`, with no `.env.local` and no key. The README was then checked line by line against the code.

Findings that the epic reviews or the debt ledger of the same date ([`ponytail-debt-2026-11-30.md`](ponytail-debt-2026-11-30.md), 23 `shortcut:` markers) already accept are left out unless there is new evidence.

The project rule applies throughout: this audit never proposes cutting a Stage 1 FR, anonymity, validation, error handling, security, accessibility or the tests the grader runs.

## Tests and checks run

| Check | Where | Result |
|---|---|---|
| `npm run lint` | repo | clean |
| `npm run typecheck` | repo | clean |
| `npm run format:check` | repo | clean |
| `npm run test` | repo, machine under heavy load (load average 33, three other jobs running) | 870 passed, 1 failed, 1 skipped (872). The failure is a 30 s timeout in `tests/integration/auth.test.ts:224`, see finding 6 |
| `npx vitest run` on `auth.test.ts` and `password.test.ts` | repo, normal load | 27 passed in 6.9 s |
| `npm run test` | unpacked zip, no `.git`, no key | 870 passed, 2 skipped (872) in 12.9 s |
| `npm ci` | unpacked zip, cold cache | 16 s, lockfile in sync, 618 MB `node_modules` |
| `PORT=4517 npm run demo` | unpacked zip | ready in 4 s. `/`, `/logg-inn`, `/registrer` and `/api/health` return 200, and `/spill` redirects to `/logg-inn`. A scripted browser run logged in as the demo Host, closed collection and got "Grupperingen er ferdig" with 3 Questions and 17 Groups, with no console errors |
| `npm run build`, then `npm start` | unpacked zip | build 10 s with no warnings and 18 routes; start serves 200 |
| `npm run judge:eval` | unpacked zip | F1 0.6849, precision 0.9809, recall 0.5261, as the README says |
| `npm run judge:smoke` | unpacked zip | "skipped: no OPENROUTER_API_KEY", as the README says |
| `npm audit --omit=dev` | repo | 0 vulnerabilities (4 moderate in dev-only `drizzle-kit`) |
| `npm run test:e2e` | not run | another agent was using the machine |

**What this repo does:** Toppsvar is a Family Feud-style party game. A Host writes Questions and sends one-time Invite links or one shared link. Participants answer anonymously on their phones. A language-model Judge (or stored rulings when there is no key) groups similar Answers into ranked Boards. The Host reviews the Boards, and the group plays with Scores on a TV screen, in Norwegian or English. It is a Next.js 16 app with Drizzle, running on PGlite locally and on Postgres in the Vercel pilot.

**Load assumed:** the examiner running everything locally on PGlite with no key, on one laptop; and the SM-6 pilot, that is a few Hosts and Games of 10 to 30 Participants on Vercel serverless functions.

## Must fix

None. No path lets one Host read or change another Host's Game. Every mutation goes through `lockForMutation` with `hostId` (`src/server/games/index.ts:153-186`), and every read goes through `getOwned` (`:107-135`). Child ids are resolved inside the owned Game before any write (`src/server/review/index.ts:213-229`, `src/server/play/index.ts:215-218`). No path lets the Host tie an Answer to a link or a Participant:

- The new shared link stores answer sets with a random `id` and no timestamp or order (`src/server/db/schema.ts:117-134`, `drizzle/0016`).
- Close still shuffles the rows and gives them fresh keys (`src/server/collection/index.ts:334-347`).
- `contributor_key` and `rank` are still cleared at lock (`src/server/review/index.ts:564`).
- The new `respondents` count never reaches the client.

The locale cookie accepts only `nb` or `en` (`src/lib/i18n/index.ts:17-19`) and never feeds a redirect or a header. Migrations `0015` to `0018` keep all existing data. `0016` swaps a primary key, but it deletes no rows.

## Should fix

1. **The quick start tells the examiner to `git clone`, but the examiner gets a zip** (`README.md:298`, `:301`)
   - **What this is:** The "Utvikling" section says the app needs "Node.js … og git", and the first command is `git clone https://github.com/...`.
   - **Problem:** The hand-in is a zip with no `.git` folder. An examiner who follows the README literally clones the public repo instead of running what was handed in, or stops at a step that does not apply. Nothing in the app needs git: the tests pass in the unpacked zip (870 passed, 2 skipped).
   - **Fix:** Change line 298 to "Krever Node.js 22.13 eller nyere". Before `git clone`, add one line: "Pakk ut zip-fila og gå inn i mappa, eller klon repoet:".
   - **If we skip it:** The first thing the examiner reads does not match what they hold.
   - **Class: fix before hand-in.** Text only, five minutes.

2. **The quick start assumes port 3000 is free** (`README.md:307`, `:321`)
   - **What this is:** The README says to open `http://localhost:3000/logg-inn` after `npm run demo`. The environment table says "Bare `npm run demo` tar den fra `.env.local`".
   - **Problem:** If something already listens on 3000 (it did on this machine), `next dev` fails or picks another port, and the README gives no way out. `PORT=4517 npm run demo` in the shell works (tested, `src/cli/demo.ts:13`), but the README only shows that for `npm run dev`, and its wording suggests `.env.local` is the only way for the demo.
   - **Fix:** Under the code block, add: "Er port 3000 opptatt: `PORT=4000 npm run demo`, og åpne samme port." In line 321, replace "Bare `npm run demo` tar den fra `.env.local`" with "`npm run demo` tar den fra skallet eller fra `.env.local`".
   - **If we skip it:** An examiner with a busy port 3000 has to debug before seeing the app.
   - **Class: fix before hand-in.** Text only.

3. **The deliverables table does not link the reflection report and leaves out one root file** (`README.md:236-243`)
   - **What this is:** The "Leveranser" table lists the documents the examiner should open.
   - **Problem:** Row 243 says "Refleksjonsrapport … Leveres 5. desember" with no link, but `refleksjonsrapport.md` is in the repo root and in the zip. `tilbakemelding-prd.md` sits in the root too and is not in the table, so it looks like a leftover.
   - **Fix:** Link row 243 to `refleksjonsrapport.md` and drop "Leveres 5. desember". Add one row for `tilbakemelding-prd.md` (the teacher's feedback on the PRD), or move the file next to the PRD sources.
   - **If we skip it:** The examiner has to find 30 % of the grade on their own.
   - **Class: fix before hand-in.**

4. **`.claude/worktrees/` is not ignored** (`.gitignore`)
   - **What this is:** Agent sessions create git worktrees in `.claude/worktrees/`. Three are there now, about 1.1 GB, and `git status` shows them as untracked.
   - **Problem:** `make-zip.sh` uses `git archive HEAD`, so the zip is clean today. But one `git add -A` before the last commit adds three embedded repositories. A zip made by hand in Finder would also take the 1.1 GB.
   - **Fix:** Add `.claude/worktrees/` to `.gitignore` under the BMAD block.
   - **If we skip it:** One careless command on the last day breaks the hand-in.
   - **Class: fix before hand-in.** One line.

5. **One holder of the shared link can fill the 50-set cap and lock everyone else out** (`src/lib/limits.ts:28`, `src/server/collection/index.ts:298-304`, `README.md:166-167`)
   - **What this is:** A shared link takes answer sets from any device, up to `ANSWER_SETS_MAX` (50) per Game. Each new browser counts as a new set.
   - **Problem:** Someone in the group chat can script 50 submits, each with a new browser secret. Every later device then gets "the cap is reached", and the junk Answers go to the Judge. The only remedy is to revoke the shared link, and revoking deletes every honest set that came through it too. README point 10 says "alle som har lenken, kan svare", but not this.
   - **Fix:** Add one sentence to README point 10: "Én person med lenken kan fylle taket på 50 svarsett, og å trekke tilbake lenken sletter også svarene som kom gjennom den."
   - **If we skip it:** A known limit that the design accepted is not stated where the other limits are.
   - **Class: document.** A rate limit is a product change and is not needed at pilot size.

6. **The full test run can time out on a heavily loaded machine** (`tests/integration/auth.test.ts:224`, `src/server/auth/password.ts:7`, `vitest.config.ts:24`)
   - **What this is:** Passwords are hashed with scrypt at N = 2^17, which uses 128 MiB and is meant to be slow. Vitest runs all test files in parallel, and each worker hashes passwords on its own.
   - **Problem:** With load average 33 from other jobs, one test in `auth.test.ts` took 77 s against the 30 s limit and failed. Alone it passes, and the whole suite passes in 12.9 s on a quiet machine. An examiner who runs the tests while a browser and a build are busy may see one red test that says nothing about the app.
   - **Fix:** One line in the README's test section: "Går en test i `auth.test.ts` ut på tid på en travel maskin, kjør `npx vitest run tests/integration/auth.test.ts` på nytt." Do not lower the scrypt cost in tests. That would test something other than production.
   - **If we skip it:** A rare red run, with no explanation.
   - **Class: document.**

7. **About 680 lines of the copied Stageshow kit are never used** (`src/components/stageshow/phone.tsx:360-554`, `phone.css:386-582`, `clock.ts:86-305`, `stage.tsx:192-197`, `ease.ts:67-71`, `stage.css:336-338`, `:390-428`)
   - **What this is:** The landing page's demo uses a kit copied from the `stageshow` skill. `CLAUDE.md` says to copy only the files that are used, and `.claude/skills/stageshow/VENDORED.md` says only the cursors were trimmed.
   - **Problem:** These parts have no caller in `src/` or `tests/` (grepped): `LockScreen`, `Notification` and `WALLPAPER` with their `.ss-lock*` and `.ss-notification*` CSS, the film-recorder clock `installVirtualClock` and its `window.__stageshow` hook, `startSlope`, and the `ss-fade-b/r/br`, `ss-recede` and `ss-glass/window/popover` classes. The examiner reads 4,676 kit lines, and about one in seven does nothing.
   - **Fix:** Delete them, add one line to the stageshow `VENDORED.md` saying so, then run `npm run typecheck`, `npm run lint` and `tests/e2e/landing.spec.ts`. Do this on a small branch with a PR, as the branch rule asks.
   - **If we skip it:** "Ryddighet" (5 %) loses a little, and the rule in `CLAUDE.md` is visibly broken.
   - **Class: fix before hand-in,** but last on the list. It is safe because nothing calls the code.

8. **The README says every vendored skill has a `VENDORED.md`, which is not true, and seven skills are never explained** (`README.md:254`, `.claude/skills/`)
   - **What this is:** `.claude/` holds 772 of the 1,338 files in the zip. Seven skills came in commit `89daeb9` on 13 September: `ui-ux-pro-max`, `ui-styling`, `design`, `design-system`, `brand`, `banner-design` and `slides`. Together they are about 10 MB, including font files and a 800 kB icon list.
   - **Problem:** Neither the README nor `CLAUDE.md` mentions those seven. `VENDORED.md` exists only for impeccable, design-taste-frontend, stageshow and hallmark, not for the ponytail, caveman or those seven skills. The examiner sees the largest files in the zip and cannot tell why they are there.
   - **Fix:** Reword line 254 to "impeccable, design-taste-frontend, stageshow og hallmark har en `VENDORED.md` …". Add one sentence: "UI/UX Pro-skillene (`ui-ux-pro-max`, `ui-styling` med flere) ble lagt inn i fase 1 og er ikke brukt i appen." Deleting them would rewrite process history the day before the freeze, so do not.
   - **If we skip it:** About 10 MB of unexplained files, and one false sentence in the README.
   - **Class: document.**

9. **A clean install prints warnings that look like problems** (`package.json`, `src/cli/demo.ts`)
   - **What this is:** `npm ci` prints 3 deprecations (`@esbuild-kit/*`, `eslint@9`) and "4 moderate severity vulnerabilities". `npm run demo` prints ".env.local not found. Continuing without it." twice.
   - **Problem:** All of it is harmless. The audit findings are in dev-only `drizzle-kit` (`npm audit --omit=dev` gives 0), and the env file is optional on purpose. Yet `npm audit fix --force`, which npm suggests, would downgrade `drizzle-kit` to 0.18.1 and break `db:generate`.
   - **Fix:** One sentence under the quick start: the `.env.local` line and the dev-only audit warnings are expected, and `npm audit fix --force` should not be run.
   - **If we skip it:** An examiner may think the install is broken, or break it.
   - **Class: document.**

10. **Two hardening items from the architecture review are still not applied** (`next.config.ts:11-18`, `src/server/env.ts`)
    - **What this is:** Previous finding 16 asked for `frame-ancestors 'none'` and `nosniff` headers on every page, and for `DEMO_MODE=1` to be refused with a `postgres://` database.
    - **Problem:** Still open. SameSite=Lax cookies keep the Host's session out of cross-site frames, so the clickjacking risk is low. The `DEMO_MODE` guard could break the pilot if its environment sets `DEMO_MODE`, and nobody can check that before the freeze without the Vercel settings.
    - **Fix:** None now.
    - **If we skip it:** Same as on 24 November: two small hardening steps stay undone.
    - **Class: leave.** It is low risk, not on the examiner's path, and the guard is not safe to add blind.

11. **"Neste lag" has no stale check, unlike undo and "Neste spørsmål"** (`src/server/play/index.ts:296-327`)
    - **What this is:** The Host passes the turn to the next Team. Undo and "Neste spørsmål" send what the screen shows and refuse a stale request. `nextTeam` does not.
    - **Problem:** With `/vert` open in two tabs, both pressing "Neste lag" moves the turn twice and skips a Team. A double press in one tab is already blocked (`src/components/usePlay.ts:93`).
    - **Fix:** If two `/vert` tabs ever becomes supported, send the shown `teamId` and throw a code that is in `STALE`.
    - **If we skip it:** Nothing changes in the normal setup of one Host on one `/vert`.
    - **Class: leave.**

## Nice to have

12. **`FailureNotice` still lives inside the Review list** (`src/components/ReviewGroups.tsx:59`, imported by `LockBoard.tsx:9` and `MarkReviewed.tsx:10`)
    - **What this is:** This is half of previous finding 17. `NETWORK_SUBMIT` is gone from `src/`, but the shared notice was never moved.
    - **Fix:** Move it next to `src/components/Notice.tsx`.
    - **If we skip it:** Two components depend on an unrelated file.
    - **Class: leave.**

13. **The owner check is copied in three pages** (`src/app/spill/[id]/page.tsx:43-61`, `play-page.tsx:28-68`, `gjennomgang/page.tsx:18-41`)
    - **What this is:** Previous finding 11 is still open, in a smaller form now that `skjerm` is a redirect. `page.tsx` still calls `auth.requireHost()` at lines 84, 218, 235 and 262. That call is `cache()`d, so the cost is lines, not time.
    - **Fix:** Let `ownedGame` in `page.tsx` return `{ hostId, ...game }`, as `play-page.tsx:48-51` does, and drop the four calls.
    - **If we skip it:** A change to the not-found rule must be made three times.
    - **Class: leave.**

14. **Small duplicated helpers, one of which disagrees** (`src/server/review/index.ts:187` and `src/server/games/index.ts:46`; `src/server/auth/session.ts:19-25` and `src/lib/token.ts:8-10`; `src/lib/invite-link.ts:30`, `src/lib/review.ts:90`, `src/lib/play.ts:49`)
    - **What this is:** Previous finding 10 is unchanged. The UUID regex is lower-case only in Review and case-insensitive in Games. `sha256` is written twice, `createSession` repeats `newToken()`, and three `gameId` schemas are identical.
    - **Problem:** An upper-case UUID passes one check and fails the other. The browser never sends one, so no real request hits this.
    - **Fix:** One shared `UUID` constant, import `sha256` and `newToken`, and one shared `gameRefSchema`.
    - **If we skip it:** About 15 extra lines.
    - **Class: leave.**

15. **Breadcrumbs and some dictionary entries are copied** (`src/app/spill/[id]/page.tsx:286`, `gjennomgang/page.tsx:73`, `play-page.tsx:144`, `src/app/spill/sett/page.tsx:23`; `src/lib/i18n/*`)
    - **What this is:** Four pages build the same `<nav><ol>` with the `›` separator. Fourteen groups of dictionary keys hold identical text, for example the not-found titles, "Sluttstilling" and "Brødsmulesti", across the games, review and play areas.
    - **Fix:** One `<Breadcrumb>` component and shared keys, about 85 lines fewer.
    - **If we skip it:** One copy changes and the others drift. `tests/unit/i18n.test.ts` catches a Norwegian text mapped to two English texts.
    - **Class: leave.**

16. **`/spill/[id]/skjerm` only redirects** (`src/app/spill/[id]/skjerm/page.tsx`, `tests/integration/play.test.ts:900-909`)
    - **What this is:** A nine-line route kept for bookmarks to the screen that Story 8.6 removed.
    - **Problem:** Only developers ever had that bookmark.
    - **Fix:** Delete the route, its test and the TRACE lines, about 20 lines in all.
    - **Class: leave.**

17. **CI still does not check the generated root copies** (`.github/workflows/ci.yml`, `scripts/sync-brief.sh`)
    - **What this is:** Previous finding 19 is unchanged. `sync-brief.sh` passes in the zip today.
    - **Fix:** None in CI now. Run the script as part of the hand-in steps below.
    - **Class: leave.**

18. **Older lean items are still open** (previous findings 12, 13 and 20)
    - **What this is:** These are the `touch` option on `lockForMutation` (`src/server/games/index.ts:163`, `:183`, one caller at `:329`), the per-Group UPDATE loop in grouping (`src/server/grouping/index.ts:321-330`), and the repeated delete tests (`tests/integration/play.test.ts:336`, `tests/integration/report.test.ts:643`) plus the 49-pair test (`tests/unit/game-state.test.ts:39`).
    - **Fix:** As described on 24 November.
    - **Class: leave.** None of them is on the examiner's path, and the freeze is tomorrow.

Left out, smaller: 4.

- `mergeGroupsSchema` and `moveAnswersSchema` cap ids by `INVITE_LINKS_MAX * ANSWERS_PER_QUESTION_MAX` instead of `ANSWER_SETS_MAX * ANSWERS_PER_QUESTION_MAX` (`src/lib/review.ts:25`, `:37`). Both values are 50 today.
- `isLocale` is exported but used only in its own file (`src/lib/i18n/index.ts:11`).
- The `aria-pressed` toggle in `HostPlay.tsx:125` also flips its label, so the state is announced twice.
- Without JavaScript the landing demo shows its empty first scene instead of the poster.

## Previous findings, status

| 24 Nov | Status on 30 Nov |
|---|---|
| 1, 2, 3, 5, 6, 7, 14 | Fixed on `herding-for-frysen` (PR #19), still in place |
| 4 (raw Answer text kept after lock) | Decided: kept (issue #15, `wiki/prosjekt/beslutninger.md:10`) |
| 8 (Postgres lock proof) | TRACE reworded; the CI experiment was never run. Unchanged |
| 9 (`countsOf` used only by tests) | Skipped on 24 Nov, unchanged |
| 10, 11, 12, 13, 19, 20 | Open, see findings 13, 14, 17 and 18. All "leave" |
| 15 (`connection()` on `/svar/[gameId]`) | No longer a risk: the root layout reads the locale cookie (`src/app/layout.tsx:34`), so every page renders per request |
| 16 (headers, `DEMO_MODE` guard) | Open, finding 10, "leave" |
| 17 (component leftovers) | Half fixed, finding 12 |
| 18 (`typescript-eslint`) | Rejected on 24 Nov, unchanged |
| Left out: GitHub has no issues | Fixed: issues #10 to #18 exist, two open |

## Hand-in zip

`scripts/make-zip.sh` builds the zip from `git archive HEAD`. The zip is 10.8 MB and holds 1,338 files (26 MB unpacked), all under `G101-alfnes-sarjomaa/`.

It contains no `.env` (only `.env.example`), no `tsconfig.tsbuildinfo`, no `.data/`, no `.hallmark/`, no `.claude/worktrees/`, no `.DS_Store` and no absolute `/Users/...` paths. The only strings that look like keys are test fixtures. All 33 files in `docs-assets/` are referenced from the README, and every reference resolves. The largest files are vendored skill data (finding 8), `package-lock.json` and the README screenshots. `.logs/` ships by design. Uncommitted changes are left out, so the zip has to be rebuilt after the last commit.

Steps on hand-in day, in this order:

1. Commit everything, including the final `refleksjonsrapport.md`.
2. Run `./scripts/sync-brief.sh` and check that `git status` is clean.
3. Run `./scripts/make-zip.sh`.
4. Unzip the result into an empty folder and run `npm ci && npm run test && npm run demo` there once.

## Fix before hand-in

All four text fixes fit in one documentation commit on `main`. Finding 7 is code and goes on its own small branch with a PR.

| # | File | Change | Time |
|---|---|---|---|
| 1 | `README.md:298`, `:301` | Drop "og git"; add "Pakk ut zip-fila … eller klon repoet" | 5 min |
| 2 | `README.md:307`, `:321` | Add `PORT=4000 npm run demo` for a busy port; fix the "Bare `npm run demo`" wording | 5 min |
| 3 | `README.md:243` | Link `refleksjonsrapport.md`; place `tilbakemelding-prd.md` | 5 min |
| 4 | `.gitignore` | Add `.claude/worktrees/` | 1 min |
| 5, 6, 8, 9 | `README.md:166-167`, test section, `:254`, quick start | One sentence each: the shared-link cap, the load timeout, the vendored skills, and the expected install warnings | 15 min |
| 7 | `src/components/stageshow/*`, stageshow `VENDORED.md` | Delete the unused kit code; run typecheck, lint and the landing e2e | 30 min |

Verdict: Healthy for hand-in, with no Must findings. The app installs, builds, runs and passes its tests from the zip on a clean machine with no key. Fix first: findings 1 to 4 (README matches the zip, the port, the report link, the ignored worktrees), then the four README sentences, and finding 7 if time allows.

Lean: -800 lines possible (findings 7, 12 to 16 and 18), -0 dependencies.

Not checked:

- The e2e suite (`npm run test:e2e`), because another agent was using the machine. The scripted browser run of the demo flow above is the only browser check.
- The CI `postgres` job and native Postgres behaviour.
- Windows, Node 22 (only Node 26.12.1 was run), and live OpenRouter.
- The pilot's Vercel environment values.
- Bodies of the larger form components (`AnswerForm`, `QuestionEditor`, `InviteLinkPanel` and others, grepped only), `src/server/judge`, `src/server/demo.ts`, the Stageshow `act.ts` and `measure.ts` beyond their exports, and the `drizzle/meta` snapshots.
- `wiki/`, `prompting/` and the BMAD planning artifacts, apart from `wiki/prosjekt/beslutninger.md` and the review files cited above.
- Contrast of the landing page's mock product screens.
