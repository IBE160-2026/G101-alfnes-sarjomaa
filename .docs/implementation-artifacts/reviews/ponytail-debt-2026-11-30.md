# Ponytail debt ledger, 2026-11-30

Scope: `main` at `0c2251f` (after PR #25, epic 10, and the documentation commits of 30 November), the day before the Stage 1 freeze on 1 December. Scanned with `git grep -nE '(#|//|/[*]|\{/\*|<!--) ?(shortcut|ponytail):'` over every tracked file outside `_bmad/`, `.claude/`, `.docs/`, `wiki/`, `prompting/` and `.logs/`, so `src/`, `tests/`, `scripts/`, `.github/`, `drizzle/` and the root config were all covered. A second, looser grep for `shortcut:` found one more marker inside a multi-line CSS comment (`src/components/landing/landing.css`), which is listed too. No older `ponytail:` markers remain. Skipped: `src/components/FullscreenKey.tsx:5` ("A play shortcut", a keyboard shortcut), and the convention itself as described in `CLAUDE.md` and `refleksjonsrapport.md`.

The skill reads and reports only. Nothing in the code was changed. The previous ledger is [`ponytail-debt-2026-11-24.md`](ponytail-debt-2026-11-24.md).

## Changes since 2026-11-24

**Removed (2).** Both were closed by the hardening before the freeze (PR #19):

- Old row 5, `src/components/QuestionEditor.tsx`, `crypto.randomUUID()` needing a secure context: the marker and the call are gone, so "Legg til spørsmål" no longer depends on https or localhost.
- Old row 14, `tests/TRACE.md`, the stale "`shortcut:` until Story 7.3's real-Postgres CI job": the entry now names the Postgres race test that covers the Game lock and says what is not proven, without a marker.

**Reworded (3).** Old rows 7, 8 and 10 now name the real condition, as the last ledger asked: `limits.ts` (four long names and Scores over 99 together), `password.ts` (the queue now has a cap; the remaining limit is no per-IP rate limit) and `games/index.ts` (the cascade indexes exist; the remaining limit is an unbatched `DELETE`).

**New (11).** From Stories 8.5 and 8.6 (the TV page), 9.1 (the landing page) and Epic 10 (English and Norwegian): rows 2, 5, 7 to 12, 15, 16 and 17 below.

In all: 14 markers, less 2 removed, plus 11 new, gives 23.

## Ledger

### Root config

1. `playwright.config.ts:76`, the e2e suite runs `npm run demo` as its second web server on the working copy's `.data/demo`. **Ceiling:** one `next dev` per repo, so the run exits while a developer's `npm run dev` or demo runs, and every run recreates `.data/demo`. **Upgrade:** give the e2e server its own `distDir` if that bites. Unchanged.

### src/app

2. `src/app/page.tsx:28`, the landing page shows "Gå til mine spill" when a session cookie is present, without checking the session. **Ceiling:** a stale cookie shows the button until the next login, and `/spill` then sends the visitor on to log in. **Upgrade:** when `/` must be right for expired sessions. New (Story 9.1).

### src/cli

3. `src/cli/demo.ts:7`, `tsconfig.cli.json` maps `next/navigation` to a private Next path. **Ceiling:** a private import can move in any Next release. **Upgrade:** re-check when upgrading Next. Unchanged.

### src/components

4. `src/components/DownloadReport.tsx:8`, the usage report fetches on click. **Ceiling:** without JavaScript an error still opens the raw JSON body. **Upgrade:** a no-JS error page "if that matters". Unchanged; still the softest trigger.

5. `src/components/LocaleProvider.tsx:6`, both dictionaries ship in the client bundle. **Ceiling:** a few kB gzipped. **Upgrade:** load only the active one if a third locale or much more copy arrives. New (Epic 10).

6. `src/components/OnceLinkList.tsx:39`, the once-shown link list does not cover browser Back and Forward. **Ceiling:** `popstate` cannot be cancelled. **Upgrade:** intercept the router if Hosts lose links that way. Unchanged.

7. `src/components/TvBoard.tsx:47`, Bom is not saved, so a TV on another device never shows it. **Upgrade:** save it if that matters in play. New (Story 8.5). The README states it.

8. `src/components/TvBoard.tsx:53`, a TV on another device stops following after `TV_IDLE_MS` without a move until someone wakes it. **Upgrade:** push from the server if long pauses mid-Game are common. New (Story 8.5).

9. `src/components/TvBoard.tsx:77`, a waiting TV on another device stops polling after `TV_IDLE_MS` and follows the start only once focused or visible again. **Upgrade:** poll until play starts if TVs wait that long. New (Story 8.6). Manual check T9 covers this case.

10. `src/components/TvBoard.tsx:179`, labels and Questions carry the page's `lang`, not their own (WCAG 3.1.2). **Ceiling:** a Host's language is unknown. **Upgrade:** give a Question set Game's containers its set's `lang` if screen-reader users report the wrong voice. New (Epic 10).

11. `src/components/stageshow/cursor.tsx:37`, the copied Stageshow cursor holds only the three glyphs the landing demo uses; every other kind draws the arrow. **Upgrade:** copy the rest back from the vendored kit when a demo drags, resizes or waits. New (Story 9.1).

12. `src/components/landing/landing.css:19`, the landing page's breakpoints copy the Stage props and the page grid by hand. **Upgrade:** update them together if either changes. New (Story 9.1). The trigger is a maintenance rule rather than a limit; it holds as long as the landing page is edited by people who read the comment.

13. `src/components/useDocumentTitle.ts:8`, re-applies the page title against Next's head re-render. **Upgrade:** replace with metadata or a React `<title>` once Next stops rewriting `<title>`. Unchanged.

### src/lib

14. `src/lib/limits.ts:65`, `TEAM_NAME_MAX = 14`. **Ceiling:** four near-14-character wide-letter names with three-digit Scores overflow. **Upgrade:** re-check the column if that occurs together in the pilot. Reworded since the last ledger.

15. `src/lib/i18n/index.ts:47`, server messages are matched to the dictionary by their Norwegian text. **Ceiling:** a message written as a literal instead of from the Norwegian dictionary reaches an English viewer in Norwegian, and only Norwegian to English is converted. **Upgrade:** message keys when a third language or many new messages arrive. New (Epic 10). This is the marker most likely to cause a visible bug: a new error message added without the dictionary shows Norwegian on an English page, and no test catches it unless an English test hits that message.

16. `src/lib/play.ts:28`, the screen-reader suffix after a number assumes the number leads the text. **Upgrade:** change it if a language puts the number last. New (Epic 10). True for both shipped languages.

17. `src/lib/question-sets.ts:46`, the language of a Question set Game is inferred from a Question's text, since the Game stores only the set's id. **Upgrade:** store the set's locale on the Game if a text ever reads the same in both files. New (Epic 10).

### src/server

18. `src/server/auth/password.ts:19`, the scrypt queue cap is per process and there is no per-IP rate limit. **Ceiling:** a flood on one serverless instance refuses real Hosts there instead of delaying them. **Upgrade:** a per-IP limit if Hosts in the pilot report "Prøv igjen om litt" at login. Reworded since the last ledger (the cap was added in PR #19), so it is listed here as changed, not new.

19. `src/server/db/vacuum.ts:23`, `VACUUM (FULL, SKIP_LOCKED)` rewrites both link tables for every Game. **Ceiling:** submits to other Games wait for it. **Upgrade:** per-Game cleanup or partitioning if submits start queueing. Unchanged; it carries FR-11 to FR-13 at the storage level and must not be cut.

20. `src/server/games/index.ts:341`, the retention purge is one unbatched `DELETE`, with no index on `played_at`/`updated_at`. **Upgrade:** batch it if a purge run nears the serverless time limit, index the dates if Games reach tens of thousands. Reworded since the last ledger (the cascade indexes were added in PR #19).

21. `src/server/judge/providers/openrouter.ts:101`, the live Judge retries at once and ignores `Retry-After`. **Upgrade:** wait for it if 429s show up in the pilot. Unchanged; never runs without a key.

22. `src/server/judge/providers/replay.ts:107`, the replay Judge names the first covered item's ruling as the result's model. **Upgrade:** one model per Question if mixed fixtures ever matter. Unchanged.

### tests

23. `tests/e2e/fixtures.ts:32`, the anonymity secret scan skips Answers under 3 characters and UUID-shaped Answers. **Upgrade:** add them if a test ever relies on such an Answer. Unchanged.

## Summary

| Since 2026-11-24 | Count | Rows |
|---|---:|---|
| Unchanged | 9 | 1, 3, 4, 6, 13, 19, 21, 22, 23 |
| Reworded | 3 | 14, 18, 20 |
| New | 11 | 2, 5, 7, 8, 9, 10, 11, 12, 15, 16, 17 |
| Removed | 2 | old rows 5 and 14 |

23 markers, 0 with no trigger. None needs fixing before the freeze. Two are worth knowing for the report: row 15 (an untranslated server message shows Norwegian on an English page) and row 2 (a stale cookie shows "Gå til mine spill"). Rows 4 and 12 have the softest triggers.
