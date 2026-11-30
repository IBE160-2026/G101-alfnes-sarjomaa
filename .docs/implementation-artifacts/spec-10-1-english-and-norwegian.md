---
title: 'Story 10.1: English and Norwegian across the app'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: 'a1701d1'
context:
  - '{project-root}/.docs/planning-artifacts/prds/prd-Toppsvar-2026-10-12/prd.md'
  - '{project-root}/.docs/planning-artifacts/architecture/architecture-Toppsvar-2026-11-21/ARCHITECTURE-SPINE.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/EXPERIENCE.md'
warnings:
  - 'Amends PRD NFR-7 and FR-33, the architecture Conventions (Language) and AD-17, and EXPERIENCE.md (Foundation, Voice and Tone, Accessibility Floor).'
deferred: []
---

<intent-contract>

## Intent

**Problem:** The product owner asked on 2026-11-29: «Kunne du også nå legge til både engelsk og norsk?», for the whole app: the landing page, log in and create account, the Host pages, the answer form and link pages, Review, Team setup, the Host view, the TV page, errors and notices, and page titles. NFR-7 said the interface is Norwegian only, and every string was a literal in its component.

**Approach:** A typed dictionary per area with Norwegian and English side by side, a `t()` helper on the server and in the client, and the locale from a cookie set by a language switch, else Norwegian (until 2026-11-30: else from `Accept-Language`; see the Spec Change Log). Norwegian stays the default and its output does not change by a byte, so every existing test keeps passing.

## Story

As a Host, a Participant or a visitor who reads English better than Norwegian,
I want to switch the app to English on my device,
So that I can make, answer and play a Game in English.

## Boundaries & Constraints

**Always:**
- Locales `nb` (default) and `en`, per device. The `locale` cookie decides; without a valid one, `nb`. `Accept-Language` is not read (amended 2026-11-30; it used to give `en` when its first tag started with `en`). `<html lang>` follows (WCAG 3.1.1).
- Every string the product writes: text, `aria-label`, live-region announcements, dialogs, pending labels, page titles, server and validation messages, the demo notice, the usage report's filename, the landing page's demo and stills.
- Codes, ids, routes, cookie names, `data-*` hooks and log fields unchanged.
- Norwegian output byte-identical: existing tests pass with no edit except Story 9.2's.
- The switch is a real button with its own `lang`, keyboard reachable, at least 44 px, in the header of every chrome.

**Never:**
- No new dependency.
- No translation of Host-written content, Answers, Stored rulings or the Judge prompt; Grouping and replay stay byte-identical.
- No change to behaviour, layout or the Board's order.

## Acceptance Criteria

**AC1 (unit)** Every dictionary key exists in `nb` and `en`, non-empty, with the same placeholders, prefixed by its area; no key is shared by two areas; one Norwegian text has one English text. `parseLocale` and `localize` behave as above.

**AC2 (e2e)** On the landing page, "English" turns the header and hero English with `<html lang="en">`, the choice holds on the next page, and "Norsk" switches back.

**AC3 (e2e)** *Amended 2026-11-30:* `Accept-Language: en` without a cookie gives Norwegian, and "English" still switches the page to English. (Was: `Accept-Language: en` without a cookie gives English.)

**AC4 (e2e)** In English, a Host registers, creates a Game, writes a Question and makes a shared link; three English devices answer; the Host closes, reviews, locks, sets up Teams, and a reveal on the Host view shows on the TV page, which is English.

**AC5 (NFR-6 · e2e)** axe finds no serious or critical violations on the English landing page, Game page, answer form, Review and TV page; the switch is 44 px with its `lang`; `/spill` and the answer form have no horizontal scroll at 320 px.

**AC6 (integration)** Norwegian is unchanged (the whole suite passes without edits beyond Story 9.2), and a Game created from a Question set in English stores the English texts.

**AC7 (process)** Leftover Norwegian is searched for in every changed file; anything left untranslated is listed below.

</intent-contract>

## Design

**Why no library.** Two languages, a few hundred strings and plurals that need two keys at most. `next-intl` or similar would add a dependency, a provider, a middleware or routing convention and message files in a format the types cannot check as directly. The house solution is about 100 lines: `src/lib/i18n/index.ts` (types, `parseLocale`, `translate`, `makeT`, `localize`), `dict.ts` (the typed pair), `messages.ts` (the merge), `src/server/locale.ts` (`getLocale`, `getT`), `src/components/LocaleProvider.tsx` (`useLocale`, `useT`) and `src/components/LanguageSwitch.tsx`. (`src/app/locale-actions.ts` with a `setLocale` Server Action existed until the review; see Review fixes.)

**Dictionary convention.** One file per area (`common`, `landing`, `auth`, `games`, `collect`, `answer`, `review`, `play`), each `dict({ nb: {...}, en: {...} })`. The type requires the English object to have exactly the Norwegian keys. Keys are flat strings prefixed by the area (`"play.miss"`); `common.ts` also holds `error.<CODE>` for every `ErrorCode`. Placeholders are `{name}`; plurals are two keys chosen in code (`...One`, `...Other`). Sentences around an element (`<strong>`, `<code>`, a link) are split into keys, so each language can order its words.

**Where the locale is read.** Only in `getLocale()` on the server. The root layout reads it once, sets `<html lang>` and passes it to `LocaleProvider`, so client components need no prop. Server components and `generateMetadata` call `getT()`. `global-error.tsx`, which replaces the root layout, reads the cookie in the browser.

**Server and validation messages.** Services, zod schemas and the CLI keep producing Norwegian, from the dictionary (`nb["games.titleLength"]`), because the integration tests assert those texts and the logs and CLI are Norwegian. `toFailure(error, locale)` returns the message and every field error in the viewer's locale by looking the Norwegian text up (`localize`); every action passes `await getLocale()`. A message that interpolates a limit is built with the constant in both languages, so the lookup still matches. Client-side validation (the answer form) shows its messages through `localize(useLocale(), message)`.

**The switch.** One button that names the other language in that language ("English" with `lang="en"` on a Norwegian page, "Norsk" with `lang="nb"` on an English one). One button instead of two fits the Host chrome at 320 px next to "Mine spill" and "Logg ut". It is a plain `type="button"` that writes the `locale` cookie in the browser (only `nb` or `en`, path `/`, a year, `SameSite=Lax`) and calls `router.refresh()` in a transition (with `aria-busy` while it runs), so the switch keeps the URL and client state (the answer form's unsent Answers). The first version called a Server Action instead; a failed request then threw the page into the error boundary (see Review fixes). A form would have worked without JavaScript, but it put a second form with a submit button and Next's hidden action input on pages whose tests and assistive-tech paths count on one form; the app needs JavaScript for its forms anyway. It sits in the Host chrome, the Participant chrome, the landing header and the log-in and create-account pages. The TV page has none: it is opened in the Host's own browser and follows the Host's cookie.

**Question sets.** `data/question-sets/protoqa-en.json` holds only the set names, the Question texts and the Group labels; `src/lib/question-sets.ts` merges them with the Norwegian file's ids, source ids, cluster ids and Counts at load (changed in the review, see Review fixes). The texts are the English ProtoQA Question texts (four lightly edited: a full stop for a statement, a straight apostrophe, a typo, a missing full stop) and short English Group labels written for the clusters, since the dataset has no labels. `QUESTION_SETS_BY_LOCALE` holds both; `createFromQuestionSet(hostId, input, locale)` takes the Host's locale and copies the texts into the Game, so the Game keeps its language whoever views it. A unit test checks that the English file has exactly the Norwegian sets, Questions and clusters. The play screen's credit follows the Game's language, read from its current Question (`setLocaleOf`): "translated and adapted" for a Norwegian set, "adapted" for an English one, worded in the viewer's language.

**Dates and numbers.** `formatDate(date, locale)` uses `nb-NO` or `en-GB`, still in Oslo time. Counts are plain integers in both languages.

**What is not translated.** Host-written titles, Questions, Group labels and Team names; Answers; Stored rulings and the Judge prompt; the demo Game's invented content (it is data in `data/`); the CLI (`npm run demo`, `judge:*`), which is a developer tool; logs; URL segments. The Board's tie-break stays an `nb` collator so the slot order does not depend on the viewer.

## Code Map

- `src/lib/i18n/*`: the dictionaries and helpers.
- `src/server/locale.ts`, `src/components/LocaleProvider.tsx`, `src/components/LanguageSwitch.tsx`, `src/app/layout.tsx`, `src/app/global-error.tsx`.
- `src/lib/errors.ts`: `MESSAGES` from the dictionary, `toFailure(error, locale)`; every `actions.ts` and the report route pass the locale.
- Every page and component with text; `generateMetadata` for titles.
- `src/lib/question-sets.ts`, `src/server/review/index.ts`, `data/question-sets/protoqa-en.json`.
- Tests: `tests/unit/i18n.test.ts`, `tests/unit/question-sets.test.ts` (mirror check), `tests/e2e/i18n.spec.ts`; `tests/integration/next-mocks.ts` gains `headers()`.

## Verification

- Gates: `npx prettier --check .`, `npm run lint`, `npm run typecheck`, `npm run test` and `npm run test:e2e`; results in "Result" below.
- `playwright.config.ts` now sets `locale: "nb-NO"`. Without a cookie the app follows `Accept-Language`, and Chromium's default `en-US` turned every page English in the first e2e run (the smoke test's `<html lang="nb">` failed). The setting also reaches contexts made with `browser.newContext()`, so no existing test changed. The English specs set the cookie or `locale: "en-GB"` themselves. *Removed 2026-11-30:* with Norwegian as the only default, Chromium's `en-US` no longer matters, and the suite passing without the override shows the new default.
- A consequence worth knowing: a Norwegian whose browser's first language is English now gets English until they press "Norsk". That is what NFR-7 (amended) asks for; the cookie then holds their choice. *No longer true from 2026-11-30:* every visitor without the cookie gets Norwegian.

## Spec Change Log

- 2026-11-29: created and implemented on `epic-10-to-sprak`.
- 2026-11-30: Design and Code Map updated for the review fixes (the switch writes the cookie in the browser; the English question-set file holds only texts). The ACs are unchanged; `epics.md` was aligned with them.
- 2026-11-30: the product owner decided that Norwegian is always the default (branch `epic-10-norsk-standard`). `parseLocale(cookie)` returns the cookie when it is `nb` or `en`, else `nb`; `getLocale` no longer reads `headers()`, `global-error.tsx` no longer passes `navigator.language`, and the `headers()` mock in `tests/integration/next-mocks.ts` is gone. AC3 is amended, and `playwright.config.ts` no longer sets `locale: "nb-NO"`. PRD NFR-7, the architecture spine, `EXPERIENCE.md`, the README and `tests/TRACE.md` follow.

## Result

- Implemented on `epic-10-to-sprak` in commits per area: the foundation, log in and create account, the landing page (with Story 9.2), Mine spill and the Game page, the answer form and link pages, Questions and links, Review, play, then the switch fix, the tests and the documents.
- About 420 keys per language across eight area files.
- Gates on the last commit: `npx prettier --check .` clean, `npm run lint` clean, `npm run typecheck` clean, `npm run test` 864 passed and 1 skipped (50 files), `npm run test:e2e` 126 passed.
- Test changes beyond Story 9.2, both to shared test setup, not to assertions: `playwright.config.ts` sets `locale: "nb-NO"` (see Verification) *(removed 2026-11-30, see the Spec Change Log)*, and `tabThrough` in `tests/e2e/fixtures.ts` follows up to 30 stops instead of 20, because the switch is one more stop and the Question editor with three Questions passed 20. `tests/integration/next-mocks.ts` gained `headers()`.
- The first switch was a form with a submit button. It made `form button[type=submit]` match two buttons on the log-in page and added Next's hidden action input to the landing page's control count, so it became a plain button (see Design). The Host chrome's right-hand row now wraps under the wordmark as one row at narrow widths, since the switch made it too wide for 320 px.
- Checked by eye at 320 and 1280 px in English: the landing page, `/spill` and the Host chrome.
- After the review fixes (2026-11-30): `npx prettier --check .`, `npm run lint` and `npm run typecheck` clean, also on every commit of the branch; `npm run test` 870 passed and 1 skipped (50 files); `npm run test:e2e` 128 passed.

## Review fixes

Three reviews ran on the branch before the PR: `bmad-code-review`, `ponytail-review` and an `impeccable` audit. Their reports are committed unchanged in `.docs/implementation-artifacts/reviews/epic-10-{bmad-code-review,ponytail-review,impeccable-audit}.md` (`eb38440`). Each finding was checked against the code before it was fixed. Commits are on `epic-10-to-sprak`.

**bmad-code-review**

| # | Finding | Outcome | Commit |
|---|---|---|---|
| 1 | Nothing tests that a refused action reaches an English viewer in English | Done: `toFailure(…, "en")` unit test with `fieldErrors`; `createGame` with the `locale=en` cookie and an empty title; the English report filename | `b5c0b5f` |
| 2 | `ATTRIBUTION.md` does not cover `protoqa-en.json` | Done: a section with the selection, the four edited Questions by source id, and the Group labels written by the group | `879e574` |
| 3 | The play screen's ProtoQA credit follows the viewer, not the Game | Done, option (b) without a column: `setLocaleOf` reads the set's language from the current Question; the credit says "translated" only for a Norwegian set. Integration test for both combinations | `d55357d` |
| 4 | Commits 2 to 8 did not type-check | Done before the first push: the history was rebased so `export const NETWORK` stays until its last importer goes (`Lagoppsett, vertsvisning og TV …`). Every commit now passes `npm run typecheck`, and the final tree is identical | history |
| 5 | A failed language switch shows the error page | Done: the switch writes the cookie in the browser and calls `router.refresh()`; `locale-actions.ts` is deleted | `bf5bded` |
| 6 | English paths without tests | Done: the switch is pressed in the Host and Participant chrome, an unsent Answer survives a switch without a reload, `formatDate` and `fallbackNotice` in English, and the English landing page names Family Feud exactly twice | `bf5bded`, `b5c0b5f` |
| 7 | Untranslated content carries the page's `lang` | Option (a): recorded as a known limit in `EXPERIENCE.md` (Accessibility Floor) and a `shortcut:` comment in `TvBoard.tsx` | this commit |
| 8 | `epics.md` and the README do not match the spec | Done: Story 10.1's ACs in `epics.md` are the spec's; the README says the switch is on every page except the TV view | this commit |

**ponytail-review**

| # | Finding | Outcome | Commit |
|---|---|---|---|
| 1 | Error texts are matched by their Norwegian wording | Kept for this PR, as the review advised: a `shortcut:` comment on `localize`, and the false comment in `AnswerForm.tsx` is corrected | `a17d5ea` |
| 2 | The language button can reach the error boundary | Done, same fix as bmad 5 | `bf5bded` |
| 3 | The landing demo copies the real UI's words | Done for the 13 demo and still keys, which now read the real keys. Moving the three repeated texts ("Brødsmulesti", "Vi finner ikke dette spillet", "Feil:") to `common.*` was not done: the unit test pins them together and nothing shows old words | `a17d5ea` |
| 4 | Dead code | Done: `common.loading`, `LOCALES`, `TOO_FEW_ANSWER_SETS_SHARED` and `QUESTION_SET_CREDIT` are gone | `a17d5ea`, `d55357d` |
| 5 | Defaults let a caller forget the language | Done: the locale or `t` is required in `toFailure`, `formatDate`, `fallbackNotice`, `createFromQuestionSet` and the count helpers | `a17d5ea` |
| 6 | `protoqa-en.json` repeats the Norwegian structure | Done: the English file holds only names, texts and labels (1,092 to 320 lines), merged at load; the test checks that it has exactly the Norwegian sets, Questions and clusters | `879e574` |
| 7 | Small test repeats | Done: the `translate` test is gone, and one limit test runs over both languages | `a17d5ea`, `879e574` |

**impeccable audit**

| # | Finding | Outcome | Commit |
|---|---|---|---|
| M1 | "Answering now" wraps in the TV's active-team tile | Done: "Up now" (`play.answeringNow`, `play.saidTeam`; the landing still now reads the same key) | `f717421` |
| M2 | The gate shows "answer sets" | Done: "You need at least 3 responses before you can stop collecting", and the count says "responses received". "Response" is added to the English term map in `EXPERIENCE.md` | `f717421`, this commit |
| S1 | "Close answers" | Done: "Stop collecting", the dialog title, the pending label and the Participant lines | `f717421` |
| S2 | Long landing headline, comma splice | Done: "The party game about your friends"; "The AI groups similar answers, and you have the final say" | `f717421` |
| S3 | "Played" | Done: "Finished" | `f717421` |
| S4 | "Create" and "Make" for one act | Done: "Create" for links, as for games and accounts | `f717421` |
| S5 | Group labels | Done: one verb form per Board, "fireplace", the listed rewrites, and British spelling in the labels ("Bar or cinema" kept). The ProtoQA Question texts keep their American spelling, as the source's | `879e574` |
| S6 | The scoring choice | Done: "Points are based on", "Percentage of people who answered", and the locked-board message | `f717421` |
| S7 | One-word last lines | Done: a no-break space in "Answer 1" and the shorter Add answer hint | `f717421` |
| S8 | The answer form's footnote | Done | `f717421` |
| S9 | Landing lines that read as translated | Done: the review text, the TV heading and text, the stills' team names, the course line | `f717421` |
| S10 | British and American forms mixed | Done: British English throughout ("afterwards"), and `Intl.ListFormat("en-GB")` ("1, 2 and 3") | `b5c0b5f`, `f717421` |
| N1 | The switch is a size smaller than the links beside it | Done: it inherits the body size; the e2e test checks the Host chrome at 320 px. The `-mr-3` edge alignment on the log-in pages was not done | `f717421` |
| N2 | axe `target-size` with the Review menu open at 375 px | Not done: WCAG 2.2 (2.5.8) is outside NFR-6 (WCAG 2.1 AA), and the default Review state is clean | |
| N3 | "Manual" | Done: "By hand" | `f717421` |
| N4 | Small wording polish | Done, every row of the audit's table | `f717421` |

**Not changed:** the default-language rule (the cookie, else `en` when the first `Accept-Language` tag starts with `en`, else `nb`). It is an open decision for the product owner and lives in one place, `parseLocale` in `src/lib/i18n/index.ts`, so changing it is a one-line edit. *Decided 2026-11-30:* the cookie, else `nb`; see the Spec Change Log.

