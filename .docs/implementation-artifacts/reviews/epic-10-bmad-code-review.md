# Epic 10 and Story 9.2 code review (bmad-code-review)

- **Date:** 2026-11-29
- **Scope:** `git diff main...epic-10-to-sprak`, which covers Story 9.2 (Family Feud named as a comparison on the landing page) and Story 10.1 (English and Norwegian across the app). Eleven commits, from `3f59d9b` to `29f3324`, on the merge base `a1701d1` (both specs' `baseline_revision`).
  - 99 files changed, +4,184/-815.
  - The reviewers read the whole diff except `data/question-sets/protoqa-en.json` (1,092 lines of data): 7,766 lines, about 345 kB. The data file was checked separately in triage (see "Verified clean").
- **Mode:** `full`. The diff was checked against:
  - `spec-10-1-english-and-norwegian.md` and `spec-9-2-mention-family-feud-on-the-landing-page.md`, including their Always/Never lists, ACs and Result sections;
  - Story 9.2 and Story 10.1 in `epics.md`;
  - the PRD as amended on 2026-11-29: §6.3, NFR-7 and FR-33;
  - `ARCHITECTURE-SPINE.md` (the Language convention, the Error codes convention and AD-17, as amended);
  - the 2026-11-29 amendments in `EXPERIENCE.md`.
- **Layers:** Blind Hunter, Edge Case Hunter, Verification Gap and Acceptance Auditor. All four completed and none failed.
- **Focus asked for by the orchestrator:**
  - Norwegian user-facing text that still bypasses `t()`;
  - whether mapping server errors by their Norwegian text is fragile, especially for messages with values in them;
  - the locale cookie: validation, caching (could one user's locale leak to another through a cached page), dynamic rendering, and `<html lang>`;
  - the language button: the `setLocale` Server Action, CSRF, validation, and behaviour without JavaScript;
  - the TV page following the Host's cookie, and the Question set language being fixed when the Game is created;
  - anonymity and log hygiene (AD-17), and the Judge and replay staying byte-identical;
  - whether Playwright's new `locale: "nb-NO"` hides problems;
  - whether intermediate commits compile;
  - the trademark wording in Story 9.2.
- **Triage:**
  - Every claim was checked at the cited lines, and past the diff where needed: `src/lib/i18n/index.ts`, `messages.ts`, `dict.ts`, all eight area files, `src/lib/errors.ts`, `src/server/locale.ts`, `src/app/locale-actions.ts`, `LanguageSwitch.tsx`, `LocaleProvider.tsx`, `src/app/layout.tsx`, `global-error.tsx`, every `"use server"` file, the report route, `AnswerForm.tsx`, `TeamSetup.tsx`, `play-page.tsx`, `src/lib/format.ts`, `src/lib/review.ts`, `src/lib/question-sets.ts`, `src/server/review/index.ts`, `data/protoqa/ATTRIBUTION.md` and `tests/e2e/i18n.spec.ts`.
  - **Dictionary consistency:** a throwaway script (not committed) loaded `nb` and `en` and checked every key. 27 Norwegian texts occur under more than one key, and each of them has the same English text under every key, so `localize` cannot pick the wrong translation today. Every key has the same placeholders in both languages.
  - **Caching:** `next build` ran on a scratch copy of `HEAD`, so the worktree's `.next` was not touched. Every route in the route table is `ƒ` (dynamic), including `/`, `/_not-found` and `/svar/[gameId]`.
  - **Intermediate commits:** each of the eleven commits was extracted with `git archive` into a scratch directory, and `npx tsc --noEmit` ran on it. All commits share 14 errors from Next's generated route types (`PageProps`, `RouteContext`), which only exist after `next typegen`. Errors beyond those are reported in finding 4.
  - No OpenRouter call was made, and no `.env` file was read.
- **Test run:** `npm run test` (PGlite): 50 files, 864 passed and 1 skipped. `npm run test:e2e` was not run, because another reviewer may start a server. The spec records the author's run: 126 passed.
- **No fixes were applied.** No source file, story spec, `deferred-work.md` or sprint status was changed. The step-04 write-back to the story files was skipped on purpose, because this run was asked to triage and report only.

## Summary

| Severity | Count | Routing |
|---|---:|---|
| High | 0 | |
| Medium | 2 | 2 patch |
| Low | 6 | 3 patch, 3 decision needed |
| Dismissed | 13 | see the last section |

The layers raised 34 findings: Blind Hunter 15, Edge Case Hunter 8, Verification Gap 4 and Acceptance Auditor 7. The Acceptance Auditor also listed the areas it checked and found in line with both specs. Triage merged findings with the same cause into 8 entries and dismissed 13.

### Verified clean (checked in triage, not only claimed by a layer)

- **No Norwegian user-facing text bypasses `t()`.**
  - A search of `src/components`, `src/app`, `src/lib` and `src/server` outside `src/lib/i18n/` for `æøå«»` found literals only in `src/server/demo.ts` and `src/server/sizing.ts`. Both are seed and test data, which the spec leaves untranslated on purpose. The Acceptance Auditor's own search also found `src/cli/judge-smoke.ts`, which is the CLI.
  - A second search for common Norwegian words in ASCII (`spill`, `lenke`, `Laster`, `Tilbake`, `Avbryt` and similar) found only element ids (`velg-…`, `flytt-til`, `poeng-hjelp`), routes and comments. None of these is read by a person, and the spec keeps ids and routes unchanged.
  - Every page title goes through `generateMetadata` with `getT()`. The landing page's meta description comes from the dictionary and does not name the show.
  - Every call to `people`, `groups`, `answers`, `groupCount`, `place`, `points`, `formatDate` and `fallbackNotice` in `src/components` and `src/app` passes the viewer's `t` or locale. The Norwegian defaults in those helpers are never relied on at a call site today. Finding 6 is about the missing test, not a missing argument.
- **Mapping server errors by their Norwegian text is safe today.**
  - Every message that a service or schema throws is a value of the Norwegian dictionary (`nb["games.titleLength"]`, `MESSAGES.INVALID_INPUT`), and none is built at run time.
  - Messages that contain a limit build it into the dictionary value with the same constant in both languages, for example `` `Navnet kan ha maks ${TEAM_NAME_MAX} tegn.` `` and `` `The name can be at most ${TEAM_NAME_MAX} characters.` `` (`play.ts:31,116`). The text the schema throws is therefore exactly the key that `localize` looks up.
  - No server message uses a `{placeholder}`. Placeholders appear only in UI keys that are translated with `t()` and never pass through `localize`.
  - All eight `toFailure` call sites pass `await getLocale()` (the three action files, the log-in and register actions, and the report route), and so does the `hostAction` wrapper.
  - **Where it is fragile:** a new service message written as a literal, instead of from the dictionary, would reach English users in Norwegian, and nothing would fail. Zod's built-in messages (a wrong type, for example) are English and pass through unchanged to Norwegian users. That was already true before this epic. Finding 1 adds the test that would catch the first case.
- **No user's locale can leak to another.**
  - The root layout calls `getLocale()`, which reads `cookies()` and `headers()`, so every route is rendered per request. The build's route table shows every route as dynamic.
  - There is no `export const dynamic`, `revalidate`, `generateStaticParams` or `"use cache"` anywhere in `src/app`, and `cacheComponents` is off.
  - The report route sets `Cache-Control: no-store` on both its success and error responses.
- **`<html lang>` follows the locale.** It is set in the root layout and in `global-error.tsx`, which reads the cookie in the browser because it replaces the root layout. The e2e test asserts `lang` on the landing page, the log-in page and the TV page.
- **The `setLocale` action is safe.**
  - It accepts only `"nb"` or `"en"` (`isLocale`) and otherwise does nothing. `parseLocale` ignores any other cookie value.
  - Next's Server Actions accept only POST and compare `Origin` with `Host`, so another site cannot set the cookie. The cookie is `SameSite=Lax`, has a path of `/` and lasts a year. A forged switch would only change the language anyway.
  - It does not work without JavaScript. The spec chose this deliberately (see Dismissed 13).
- **The TV page follows the Host's cookie.** The TV page calls `requireHost`, so it runs in a browser where the Host is logged in, and it reads that browser's cookie. The English e2e test opens the TV page in the Host's context and asserts `lang="en"` and English text.
- **The Question set language is fixed when the Game is created.**
  - `createFromQuestionSet(hostId, input, locale)` takes the set from `QUESTION_SETS_BY_LOCALE[locale]` and copies its texts into the Game. Viewing the Game later in another language does not change the Questions or Group labels.
  - `protoqa-en.json` has the same five set ids as `protoqa-nb.json`, with five Questions each, and the unit test checks that the two files mirror each other, down to source ids, cluster ids and Counts. A spot check of the English texts and labels ("Name something that people usually do before they leave the house for work.", "Showers and brushes teeth", "Eats breakfast") found nothing odd.
  - An integration test creates a Game from an English set and asserts the English texts.
- **Anonymity and log hygiene are unaffected (FR-11 to FR-13, AD-17).**
  - No added line in the diff writes to a log (`console`, `logEvent`, `log(`). The boundary still logs only module, operation and code.
  - `localize` only translates a message after the boundary. Error codes, ids, `data-*` hooks and log fields are unchanged.
  - The cookie holds only `nb` or `en`.
- **The Judge and replay are untouched.** The diff changes nothing under `src/server/judge`, `src/server/grouping` or `data/rulings`. The Board's tie-break still uses the `nb` collator, so the slot order does not depend on the viewer. No dictionary text reaches the Judge prompt.
- **Playwright's `locale: "nb-NO"` hides nothing.**
  - Before this change Chromium sent `en-US`, which the app now turns into English. Without the setting, every Norwegian assertion in the suite would fail. The setting pins what the specs already assumed.
  - The one case it hides, a browser whose first language is neither Norwegian nor English, is covered by the `parseLocale` unit test.
  - The English specs set the cookie or `locale: "en-GB"` themselves.
- **Story 9.2's wording uses the name descriptively only.**
  - The name appears twice, as plain text: once at the start of the hero's lead paragraph (`page.tsx:76`), in the same `<p>` and style as the rest of the lead, and once in the footer's muted small print (`page.tsx:163`). There is no heading, label, logo, colour or catchphrase.
  - The footer line states non-affiliation and names Fremantle, which owns the format.
  - The headline and section headings are unchanged, and the name is not in any page title or in the meta description.
  - The PRD §6.3 amendment matches, and `PRD.md` is in sync (`sync-brief.sh` reports OK).

## Findings

### Medium

#### 1. Nothing tests that a refused action reaches an English viewer in English

- **Location:** `src/lib/errors.ts:63-75` (`toFailure`); every `toFailure(error, await getLocale())` call site; `src/app/api/spill/[gameId]/rapport/route.ts:37-45`. Tests: `tests/unit/errors.test.ts:30-70`, `tests/unit/i18n.test.ts:54-58`, `tests/integration/report.test.ts:354-356`, `tests/e2e/i18n.spec.ts`.
- **Source:** Verification Gap (pre-verified) and Blind Hunter, plus the orchestrator's question about fragility.
- **What happens:**
  - `toFailure` translates `message` and every `fieldErrors` value through `localize`. That is the one mechanism that makes server and validation messages English.
  - `errors.test.ts` always calls `toFailure` without a locale, so only the `nb` default runs. `i18n.test.ts` tests `localize` on its own. The only integration test that sets `locale=en` checks a success. The English e2e flow submits only valid input. `report.test.ts` checks only the Norwegian filename.
  - Any of these regressions passes the whole suite: reverting the `fieldErrors` mapping to `fieldErrors: e.fieldErrors`, dropping the locale from `hostAction`, or a new service message written as a literal instead of from the dictionary. An English Host would then see "Navnet må ha 1–80 tegn." or "Sjekk feltene som er merket, og prøv igjen.".
- **Fix:**
  - In `errors.test.ts`: `toFailure(new DomainError("INVALID_INPUT", { title: nb["games.titleLength"] }), "en")` equals `{ code: "INVALID_INPUT", message: en["error.INVALID_INPUT"], fieldErrors: { title: en["games.titleLength"] } }`.
  - One integration case that sets the `locale=en` cookie in the mock jar, calls `createGame` with an empty title, and expects `en["games.titleLength"]`. This pins how the locale reaches the action.
  - One `locale=en` case in `report.test.ts` that expects `toppsvar-usage-report.json`.

#### 2. The licence notes do not cover the English Question sets

- **Location:** `data/protoqa/ATTRIBUTION.md:46-72`; the `note` field in `data/question-sets/protoqa-en.json`.
- **Source:** Acceptance Auditor and Blind Hunter. Verified in triage.
- **What happens:**
  - CC BY 4.0, and FR-33 with it, requires saying what was changed. `protoqa-en.json` is a new derived work: four Questions were lightly edited (a full stop for a statement, a straight apostrophe, a typo, a missing full stop), and every English Group label was written by the group, because the dataset has no labels.
  - `ATTRIBUTION.md` describes only `protoqa-nb.json`. Its section starts "`data/question-sets/protoqa-nb.json` holds five Question sets", says the labels are Norwegian, and says the play screen shows "Spørsmål fra ProtoQA (CC BY 4.0), oversatt og tilpasset". The diff does not touch the file.
  - The English file's `note` points readers to `ATTRIBUTION.md` for the changes, and the README calls that file the place for "Kreditering og endringer". A reader who follows either link finds nothing about the English set.
- **Fix:** add a short section to `ATTRIBUTION.md` for `protoqa-en.json`: the same selection and Counts as the Norwegian file, the four edited Questions with their source ids, the English Group labels written by the group (with the same AI-assisted and reviewed process as the Norwegian ones), and the English credit line "Questions adapted from ProtoQA (CC BY 4.0)".

### Low

#### 3. The play screen's ProtoQA credit follows the viewer's language, not the Game's (decision needed)

- **Location:** `src/app/spill/[id]/play-page.tsx:125` (`credit={game.questionSet ? t("games.setCredit") : undefined}`); `src/lib/i18n/games.ts:8,92`.
- **Source:** Blind Hunter and Acceptance Auditor. Verified in triage.
- **What happens:**
  - The Game stores only the set's id (`game.question_set`), not which language version it was created from. The credit is chosen by the viewer's locale.
  - A Game made from the Norwegian (translated) set and played in an English browser shows "Questions adapted from ProtoQA (CC BY 4.0)", which leaves out "translated". FR-33 asks the credit to say that the material is translated and adapted.
  - A Game made from the English set and played in Norwegian shows "oversatt og tilpasset", which says it was translated when it was not.
  - Both cases need a Host to switch language after creating the Game, or a TV on another device, so they are rare. The cost is a slightly wrong licence line, not a broken screen.
- **Choice:**
  - (a) Record the set's language on the Game (a nullable `question_set_locale` column, set in `createFromQuestionSet`) and choose the credit from it. That is a migration for one line of text.
  - (b) Use one credit text per set language and pick it from the Questions' own language, without a column: compare the Game's first Question with the two sets. This is cheap but indirect.
  - (c) Accept it and record it as a `shortcut:` comment at `play-page.tsx:125`. Option (c) is defensible given the rarity, and `ATTRIBUTION.md` (finding 2) carries the full credit either way.

#### 4. Commits 2 to 8 on the branch do not type-check (decision needed)

- **Location:** commits `80e0750`, `c60ebf5`, `30098ff`, `2fb0e8c`, `a5bf695` and `7d679a7`; the first commit with the cause is `80e0750` (`src/components/useFormAction.ts` loses `export const NETWORK`).
- **Source:** the orchestrator's process question. Measured in triage.
- **What happens:**
  - `80e0750` removed `NETWORK` from `useFormAction.ts` while six components still imported it. `tsc` reports `TS2305: Module '"@/components/useFormAction"' has no exported member 'NETWORK'` in `CloseCollection.tsx`, `DownloadReport.tsx`, `InviteLinkPanel.tsx`, `InviteLinkView.tsx`, `RevokeLinkPanel.tsx` and `TeamSetup.tsx`.
  - Each later commit converts some of those components. The errors beyond the shared 14 go 6, 6, 5, 4, 1 and 1, and reach 0 at `4d946fe`, when `TeamSetup.tsx` is converted. So commits 2 to 8 of the 11 (`80e0750` to `7d679a7`) fail `npm run typecheck`, and `next build` would fail on them too. Commit 1, `3f59d9b`, and commits 9 to 11 are clean.
  - Nothing breaks on `HEAD`, and CI runs on the PR's head. The cost is bisectability, and a grader who checks out a commit in the middle finds a build that does not compile. The sensorveiledning weighs commit history as evidence of process.
- **Choice:**
  - (a) Before the first push, run an interactive-free rebase that keeps `export const NETWORK` in `80e0750` and removes it in `4d946fe`, where the last importer goes. Only two commits change. This is the clean option, but it rewrites local history, so Sondre should do it or approve it.
  - (b) Leave the history as it is and say in the PR description that commits 2 to 8 are steps of one conversion and only type-check from `4d946fe`.

#### 5. A failed language switch replaces the page with the error page

- **Location:** `src/components/LanguageSwitch.tsx:19` (`onClick={() => startTransition(() => setLocale(other))}`).
- **Source:** Edge Case Hunter and Blind Hunter. Verified in triage.
- **What happens:**
  - The transition's callback returns the Server Action's promise. In React 19, an async transition that rejects is thrown to the nearest error boundary.
  - So when the request fails (a phone that has lost the network, or a server restart), pressing "English" or "Norsk" swaps the page for `ServerError` ("Noe gikk galt"). On the answer form, that unmounts the form the spec says the switch must preserve. The draft in `localStorage` survives, but the person sees a failure page instead of a quiet no-op.
  - Every other client call in the app goes through `callAction`, which catches exactly this. The switch is the one call that does not.
- **Fix:** `startTransition(async () => { try { await setLocale(other); } catch {} })`. Doing nothing on failure is right here: the page stays in its current language, and pressing again retries. A notice is not needed.

#### 6. Several English paths have no test

- **Location:** `tests/e2e/i18n.spec.ts:40-83` and the AC4 test; `tests/unit/game-state.test.ts:86-90`; `tests/unit/review.test.ts:68-134`; `tests/e2e/landing.spec.ts` (the Story 9.1 AC7 assertion).
- **Source:** Verification Gap (two gaps, pre-verified), Blind Hunter and Acceptance Auditor.
- **What happens:**
  - **The switch in the Host and Participant chrome is never pressed.** The e2e test presses it only on `/` and `/logg-inn`. No test types an Answer, presses "English" in the Participant header, and checks that the field still holds the text. That promise is the design's stated reason for a plain button. Removing `<LanguageSwitch />` from `ParticipantChrome`, or making `setLocale` redirect, would pass every test.
  - **The English output of the shared helpers is not tested.** `formatDate` and `fallbackNotice` are tested only in Norwegian. The English Review page in the e2e flow shows the fallback notice, but the test does not check its text. Every call site passes the locale today (see "Verified clean"), but the Norwegian defaults mean the type checker would not catch a call site that forgot it.
  - **English "exactly twice" is not pinned.** `landing.spec.ts` counts two mentions of Family Feud only in Norwegian. `i18n.spec.ts` checks the English lines with `toContainText` but not the count, so a third English mention would pass. The code is correct today: the name occurs only at `landing.ts:13,33,73,94`.
- **Fix:**
  - In `i18n.spec.ts`: open an answer link in the default Norwegian context, fill "Svar 1", press "English" in the header, then expect `lang="en"` and the field to keep its value. Add one `getByRole("button", { name: "English" })` check on `/spill`.
  - Unit cases for `formatDate(d, "en")` ("22 November 2026") and for `fallbackNotice(..., "en")` with two Questions (English list joining). Add `toHaveText(en("review.noKey"))`, or the demo variant the e2e server produces, in the AC4 Review step.
  - In the English landing test: `expect(page.getByText(/Family Feud/)).toHaveCount(2)`.

#### 7. Text that is not translated is marked with the page's language (decision needed)

- **Location:** every container of Host-written text and Question set text: `QuestionEditor.tsx`, `ReviewGroups.tsx`, `GroupCard.tsx`, `HostPlay.tsx`, `TvBoard.tsx`, `ScoreList.tsx`, `AnswerForm.tsx`.
- **Source:** Blind Hunter. Verified in triage.
- **What happens:**
  - On a page with `lang="en"`, a Norwegian Game's Questions, Group labels, Team names and Answers are marked as English, and the reverse happens for an English-set Game viewed in Norwegian.
  - Screen readers then read them with the wrong voice, and `hyphens: auto` hyphenates them by the wrong rules. DESIGN.md says Team names hyphenate "where Norwegian allows".
  - WCAG 3.1.2 (Language of Parts) is level AA, and NFR-6 asks for AA. The spec, NFR-7 and the amended Accessibility Floor in `EXPERIENCE.md` say nothing about it.
  - For Host-written text, the language cannot be known, and WCAG accepts that. For a Game made from a Question set, it is known at creation.
- **Choice:**
  - (a) Record it as a known limit: one sentence in `EXPERIENCE.md`'s Accessibility Floor, and a `shortcut:` comment in `TvBoard.tsx`.
  - (b) If finding 3 adds the set's language to the Game, put `lang` on the Question and label containers of such Games. Host-written Games stay as they are.
  - Option (a) is enough for the grading, since the content language is genuinely unknown for most Games.

#### 8. `epics.md` and the README do not quite match the spec

- **Location:** `.docs/planning-artifacts/epics/epics-Toppsvar-2026-11-21/epics.md:1852-1864` (Story 10.1's ACs); `README.md:199`.
- **Source:** Blind Hunter and Acceptance Auditor.
- **What happens:**
  - Story 10.1's ACs in `epics.md` differ from the spec's. AC4 says "writes Questions", where the spec says "a Question". AC7 in `epics.md` is about what is translated, but the spec's AC7 is the leftover search. Only the spec's AC1 requires that no key is shared between areas and covers `parseLocale`. `tests/TRACE.md` cites the spec's numbers, so the same AC number means two things, as in the Story 8.7 review.
  - The README says the "English" button is «øverst på hver side». The TV page has none, by design.
- **Fix:** copy the spec's seven ACs into Story 10.1 in `epics.md`. In the README, write «øverst på sidene» or «i toppen av hver side, unntatt TV-visningen».

## Dismissed

1. **The browser's language is read from the first `Accept-Language` tag only, and every language other than English gives Norwegian** (Blind Hunter). The spec's Always list defines exactly this rule ("`en` when the first `Accept-Language` tag starts with `en`, else `nb`"), and NFR-7 as amended says the same. Changing the fallback means editing the spec under review. Browsers list languages in preference order, so ignoring q-weights rarely matters.
2. **The TV page on a second device cannot switch language** (Blind Hunter). The TV page calls `requireHost`, so a second device has to log in first, and `/logg-inn` carries the switch, which sets the cookie for that device. The spec's "opened in the Host's own browser" is the common case, not the only one, but nothing is unreachable.
3. **Text already on screen keeps its old language after a switch** (Edge Case Hunter and Verification Gap). Failure notices in `CloseCollection`, `InviteLinkPanel`, `RevokeLinkPanel`, `DownloadReport` and `TeamSetup`, and server field errors in `AnswerForm`, are stored as finished strings. After an English to Norwegian switch, `localize("nb", …)` returns them unchanged, and `AnswerForm`'s missing-answers count falls back to the generic message. It takes an error on screen and a switch at that moment, and the next action replaces the text. The fix would move six components to storing keys. The commit message of `2fb0e8c` («en vist feil følger med når språket byttes») holds for the form's failure banner and its own client-side checks, but not for server field errors after an English to Norwegian switch.
4. **Team setup's default names stay in the old language after a switch** (Edge Case Hunter). "Lag 1" and "Lag 2" are the initial values of editable fields. A Host who switches language on `/lag` before editing them gets the old defaults. This is rare, the names are visible and editable, and fixing it needs a "not yet edited" flag per row.
5. **`global-error.tsx` can render `nb` on the server and `en` in the browser** (Edge Case Hunter). This page only shows when the root layout itself fails, and the worst case is a hydration warning and one re-render on a page that is already an error page.
6. **`createFromQuestionSet` uses `find(...)!` on the English sets while the schema checks the Norwegian ids** (Edge Case Hunter). Both files are static data shipped with the code, and the unit test fails if their ids differ. In triage, both had the same five ids with five Questions each. The case cannot happen in a build that passed CI.
7. **Norwegian output is not byte-identical, and shared test setup was edited beyond Story 9.2** (Acceptance Auditor). The chrome gained the switch and a wrapping row, and `playwright.config.ts`, `fixtures.ts` (`tabThrough` up to 30 stops) and `next-mocks.ts` changed. The spec's Result section lists each of these with its reason, and no assertion changed. Bringing the Always rule in line with the result means editing the spec under review.
8. **The spec's AC7 promises a list of leftovers that is not there** (Acceptance Auditor and Blind Hunter). Filling it in means editing the spec under review. This review's search (see "Verified clean") supplies the evidence: only demo and sizing data and the CLI, which the spec excludes. Story 9.2's missing Result section is the same kind of edit to a spec under review.
9. **Some keys sit in the wrong area, and three "not found" keys repeat one text** (Blind Hunter). `answer.linkCount` and `answer.linkNotActive` are Host copy kept in the `answer` area, and `games.`, `play.` and `review.notFoundTitle` share a text. No caller is harmed. The unit test enforces that one Norwegian text has one English text, and triage confirmed it for all 27 repeated texts.
10. **The TV's final standings are not checked with long English labels** (Blind Hunter). This could not be confirmed either way without running the app. The English e2e test runs axe on the TV page at 1920 × 1080. The English labels ("Answering now", "Final scores") are about as long as the Norwegian ones ("Svarer nå", "Sluttstilling") and fit the 941 px column at 48 px. If it overflowed, it would be a low cosmetic issue.
11. **The diff given to the reviewers left out `protoqa-en.json`** (Blind Hunter). This was deliberate, to keep 1,092 lines of data out of the review layers. Triage checked the file separately (see "Verified clean"). Its licence notes are finding 2.
12. **The `locale` cookie has no `Secure` flag** (triage). The session cookie sets `secure` on HTTPS. The locale cookie holds only `nb` or `en`, so reading or forging it reveals and changes nothing but the language.
13. **The switch does nothing without JavaScript** (triage, from the orchestrator's focus). The spec chose a plain button on purpose: a form put a second submit button and Next's hidden action input on pages whose tests and assistive-technology paths count on one form. Every form in the app already needs JavaScript. A first visit without JavaScript still gets the browser's language through `Accept-Language`.
