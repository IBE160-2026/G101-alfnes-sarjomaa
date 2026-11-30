# Ponytail audit of the final version, 2026-12-01

Scope: `main` at `60915cc`, the state the hand-in zip is built from. This is a delta audit against [`ponytail-audit-2026-11-30.md`](ponytail-audit-2026-11-30.md), which audited `e059e72`. Since then `main` got the README and `.gitignore` fixes from that audit (`91cc575`, `d705b83`), PR #27 (the Stageshow kit trimmed, 725 lines removed), PR #28 (`Dockerfile`, `.dockerignore`, `docker-compose.yml`, the README sections «Med Docker», «Nøkler og dommeren» and «Tester», and the cost estimate), the freeze tag `trinn-1-frys` on `c650b6b`, and report, wiki and log commits. The only code change in `src/` is the Stageshow trim. Nothing in `tests/` changed.

What was read: the full diff `e059e72..60915cc` outside `refleksjonsrapport.md`, the two PR reviews ([`fase-4-trim-stageshow-ponytail-review.md`](fase-4-trim-stageshow-ponytail-review.md), [`fase-4-docker-ponytail-review.md`](fase-4-docker-ponytail-review.md)), `src/cli/demo.ts`, and the remaining Stageshow kit in `src/components/stageshow/` against what the landing page calls. The hand-in zip was rebuilt with `git archive HEAD`, unpacked in an empty folder, and run there as an examiner would, with no `.env`, no `.git` and `OPENROUTER_API_KEY` removed from the shell. The reflection report was only searched for leftover placeholders, not read or changed.

The project rule applies: this audit never proposes cutting a Stage 1 FR, anonymity, validation, error handling, security, accessibility or the tests the grader runs.

## Tests and checks run

| Check | Where | Result |
|---|---|---|
| `npm run lint` | repo and unpacked zip | clean |
| `npm run typecheck` | repo and unpacked zip | clean |
| `npm run format:check` | repo | clean |
| `npm run test` | repo, load average about 3 | 50 files, 871 passed, 1 skipped (872) |
| `npm ci` | unpacked zip | 409 packages in 3 s (warm cache), lockfile in sync. Prints the 3 deprecations and 4 moderate audit findings the README now explains, plus an `install-scripts` notice from npm 11.20 (see "Left out") |
| `npm run test` | unpacked zip, no `.git`, no key | 870 passed, 2 skipped (872). The extra skip is the test file that needs `.git`, as on 30 November |
| `npm run judge:eval` | repo and unpacked zip | F1 0.6849, precision 0.9809, recall 0.5261, as the README says |
| `npm run judge:smoke` | unpacked zip, no key | "skipped: no OPENROUTER_API_KEY", as the README says. In the repo the shell has a key, so it made one live call |
| `npm run build` | unpacked zip | clean, 18 app routes plus the proxy |
| `PORT=4520 npm start` | unpacked zip | `/`, `/logg-inn` and `/api/health` return 200 |
| `PORT=4519 npm run demo` | unpacked zip | ready at once, prints the demo login. `/`, `/logg-inn`, `/registrer` and `/api/health` return 200, `/spill` redirects to `/logg-inn`, and the login page shows `demo@toppsvar.test`. Ctrl+C (SIGINT to the process group) stops it with exit 0 |
| `./scripts/sync-brief.sh` | repo and unpacked zip | both root copies in sync, no frontmatter |
| README relative links | unpacked zip | every link resolves, including the new `refleksjonsrapport.md` and `tilbakemelding-prd.md` rows |
| `docker compose config -q` | repo | valid. No image was built, as agreed |
| CI on `main` | GitHub | green on `811c7e8` (PR #28 merge) and `c650b6b` (freeze tag). Runs on the four doc commits after it were in progress at audit time; the Postgres job on `60915cc` had passed |
| `npm run test:e2e` | not run | as agreed. PR #27 ran `landing.spec.ts` after the trim: 14 passed |

**What this repo does:** Toppsvar is a Family Feud-style party game. A Host writes Questions and sends Invite links or one shared link, Participants answer anonymously on their phones, a language-model Judge (or stored rulings when there is no key) groups the Answers into ranked Boards, and the group plays on a TV screen. It is a Next.js 16 app with Drizzle on PGlite locally and Postgres in the Vercel pilot, and it can now also run as one Docker container.

**Load assumed:** the examiner on one laptop, from the zip, with no key, using either `npm run demo` or `docker compose up --build`; and the SM-6 pilot (a few Hosts, Games of 10 to 30 Participants on Vercel).

## Must fix

None. No code outside the Stageshow kit changed, so the server, auth and anonymity findings of 30 November still hold. The trim removed only code with no caller (confirmed again: `clock`, `LockScreen`, `Notification`, `WALLPAPER`, `startSlope` and `__stageshow` have no reference left in `src/` or `tests/`), and lint, typecheck, build and the landing e2e pass after it.

The Docker files let nothing secret into the image or the zip:

- `.dockerignore` excludes `**/.env*` (keeping `.env.example`), `.claude` (and so `settings.local.json`), `.idea`, `.vercel`, `.data`, `.git` and `node_modules`. Every git-ignored path on this machine (`.env`, `.idea`, `.data`, `.next`, `.claude`, `_bmad` user config, `node_modules`, `tsconfig.tsbuildinfo`) is excluded except the generated `next-env.d.ts`, which is harmless.
- The `Dockerfile` has no `ENV` or `ARG` with a value other than `NEXT_TELEMETRY_DISABLED=1`, runs as the `node` user, and the README passes a key only at run time with `docker run -e`.
- The app reads only `drizzle/` and `data/rulings/` from the repo at run time, and neither is excluded.
- Compose publishes on `127.0.0.1` only.

## Should fix

1. **The Stageshow notes say the unused kit code is gone, but about 450 unused lines are still there** (`.claude/skills/stageshow/VENDORED.md:33-37`; `src/components/stageshow/act.ts:558-614`, `:631-676`, `:692-857`; `keys.tsx`; `keys.css`; `stage.tsx:20`, `:759-763`; `measure.ts:172-182`; `stage.css:504-509`)
   - **What this is:** The landing demo drives the kit through an `Act` object. `FlowDemo.tsx` calls only `set`, `wait`, `click`, `move`, `snap` and `type`. The kit also offers `scroll`, `key`, `drag`, `enter`, `mark` and `cursor`, with the keycap overlay (`keys.tsx`, `keys.css`, rendered empty by `stage.tsx` whenever a script runs), the `ss-scroller` thumb helper, and a CSS rule for `Fly` and `Expand` parts that were never copied.
   - **Problem:** The 30 November audit did not read `act.ts` beyond its exports, so finding 7 missed these. `VENDORED.md` now says that from 30 November "det forsiden ikke bruker" is taken out of the copy. An examiner who reads that and then `act.ts` finds 129 lines of `drag` and a keyboard overlay that nothing uses, which contradicts both the note and the `CLAUDE.md` rule to copy only what is used.
   - **Fix:** One sentence in `VENDORED.md` after the list: "Act-metodene `scroll`, `key`, `drag`, `enter`, `mark` og `cursor`, tastaturvisningen i `keys.tsx` og `keys.css` og hjelperen for `ss-scroller` er beholdt som en del av kitets API, selv om demoen ikke bruker dem." Do not delete the code now: it is a change to the running animation engine after the freeze, and the freeze allows only fixes, tests and documentation.
   - **If we skip it:** One documentation sentence is not quite true, in the "Ryddighet" part of the grade.
   - **Class: document.**

2. **`CLAUDE.md` still says the report is a draft and the last PR is #27** (`CLAUDE.md:246-247`)
   - **What this is:** The status list in `CLAUDE.md` is in the zip, and the examiner reads it as part of the process evidence.
   - **Problem:** Line 247 says "Utkast i `refleksjonsrapport.md`, Sondre skriver de markerte delene", but the report has been filled in (`d0674af`, `7663e37`) and a search finds no placeholders left. Line 246 says "PR #2–#27", but the Docker PR #28 is merged too.
   - **Fix:** In the last commit before the zip, change line 246 to "PR #2–#28" and line 247 to "[x] Refleksjonsrapport, levert 5. des." (or "ferdig" if the zip is built before the date).
   - **If we skip it:** The hand-in says its own report is unfinished.
   - **Class: document,** in the final commit on hand-in day.

## Nice to have

Findings 10 to 18 of 30 November are unchanged and stay **leave**: the missing `frame-ancestors`/`nosniff` headers and `DEMO_MODE` guard (10), no stale check on "Neste lag" (11), `FailureNotice` inside `ReviewGroups` (12), the owner check in three pages (13), the small duplicated helpers (14), copied breadcrumbs and dictionary keys (15), the `/skjerm` redirect (16), CI not running `sync-brief.sh` (17), and the older lean items (18). None is on the examiner's path, and all are code changes after the freeze.

Left out, smaller: 3.

- `npm ci` with npm 11.20 (Node 26) also prints "4 packages have install scripts not yet covered by allowScripts". Install, tests and build all pass with it, and Node 22's npm 10 does not print it. The README sentence about expected warnings covers it in spirit.
- Ten types and constants in the kit are exported but used only in their own file (`Act`, `ActEnv`, `Bezier`, `EASE`, `EaseName`, `Look`, `PhoneFrame`, `PhoneProps`, `LookTokens`, `StageProps`). Only the `export` keyword is surplus.
- The `docker run` lines in the README publish on all interfaces while Compose binds to `127.0.0.1` (`README.md:341-348`). The Docker PR review accepted this, since `npm run demo` on the host does the same.

## Previous findings, status

| 30 Nov | Status on 1 Dec |
|---|---|
| 1 (README says `git clone` and git) | Fixed in `91cc575`: "og git" dropped, and "Pakk ut zip-fila i en tom mappe og gå inn i den, eller klon repoet" before the commands (`README.md:303-304`) |
| 2 (port 3000 busy) | Fixed: `PORT=4000 npm run demo` line (`README.md:314`), and the `PORT` row now says the demo reads it from the shell or `.env.local`. Tested with `PORT=4519` |
| 3 (report not linked, `tilbakemelding-prd.md` unexplained) | Fixed: both are rows in the deliverables table, and both links resolve in the zip |
| 4 (`.claude/worktrees/` not ignored) | Fixed in `d705b83`. `git status` is clean |
| 5 (shared link can fill the 50-set cap) | Documented at `README.md:168-169` |
| 6 (auth test can time out under load) | Documented at `README.md:416-418`. The full suite passed this time |
| 7 (about 680 unused Stageshow lines) | Fixed in PR #27 (725 lines removed). The rest of the unused kit API is new finding 1 |
| 8 (`VENDORED.md` claim, seven unexplained skills) | Fixed at `README.md:257-260` |
| 9 (install warnings look like problems) | Documented at `README.md:319-322` |
| 10 to 18 | Unchanged, "leave" |
| Left out on 30 Nov (4 items) | Unchanged |
| GitHub issues | No open issues now (two were open on 30 November) |

## Hand-in zip

`scripts/make-zip.sh` still builds the zip from `git archive HEAD`. At `60915cc` it is 10.8 MB and holds 1,346 files (24 MB unpacked), 8 more than on 30 November: the three Docker files, the two PR reviews, two PR texts, the 30 November audit and one session log, minus `clock.ts`.

It contains no `.env` (only `.env.example`), no `.data/`, no `.next/`, no `.claude/worktrees/`, no `.claude/settings.local.json`, no `.DS_Store` and no `tsconfig.tsbuildinfo`. The only absolute `/Users/` strings are the sentence in the 30 November audit that says there are none, and a vendored data file in `ui-ux-pro-max`. The only key-like strings are test fixtures in `tests/integration/db.test.ts`. The README's Docker commands match the files in the zip: `docker-compose.yml` has one service built from `.`, and the `Dockerfile` runs `npm run demo`.

Steps on hand-in day, unchanged except step 1:

1. Make the `CLAUDE.md` status change from finding 2 and the `VENDORED.md` sentence from finding 1, then commit everything.
2. Run `./scripts/sync-brief.sh` and check that `git status` is clean.
3. Run `./scripts/make-zip.sh`. A zip built before that commit is stale and must be rebuilt.
4. Unzip it into an empty folder and run `npm ci && npm run test && npm run demo` there once.

## Fix before hand-in

Nothing has to change for the app to install, build, run and pass its tests from the zip. The two document fixes take five minutes and fit in the last commit:

| # | File | Change | Time |
|---|---|---|---|
| 1 | `.claude/skills/stageshow/VENDORED.md:33-37` | One sentence: the unused `Act` methods and the keycap overlay are kept as the kit's API | 2 min |
| 2 | `CLAUDE.md:246-247` | "PR #2–#28"; the report is done, not a draft | 2 min |

Verdict: Healthy for hand-in, with no Must findings and nothing new to fix in code. Every "fix before hand-in" item from 30 November is fixed or documented, the Docker files leak nothing and match the README, and the zip installs, builds, runs the demo and passes 870 tests with no key. Make the two one-line document fixes in the last commit, then rebuild the zip.

Lean: -450 lines possible (finding 1), -0 dependencies. Not recommended after the freeze.

Not checked:

- No Docker image was built or run, as agreed. Only `docker compose config -q` was run. The Docker PR's own run is the evidence for `docker compose up --build`.
- The e2e suite, as agreed. The landing e2e result after the trim comes from PR #27.
- Windows, an x64 machine, Node 22 (only Node 26.12.1 with npm 11.20 was run), and live OpenRouter beyond the one `judge:smoke` call in the repo.
- The CI runs on the four doc-only commits after `811c7e8`, which were still running.
- The content of `refleksjonsrapport.md`, apart from a search for placeholders. The wiki, `prompting/` and `.logs/` changes were read only as diff stats.
