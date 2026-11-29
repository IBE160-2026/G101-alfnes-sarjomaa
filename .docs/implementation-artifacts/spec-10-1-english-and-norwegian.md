---
title: 'Story 10.1: English and Norwegian across the app'
type: 'feature'
created: '2026-11-29'
status: 'review'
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

**Approach:** A typed dictionary per area with Norwegian and English side by side, a `t()` helper on the server and in the client, and the locale from a cookie set by a language switch, else from `Accept-Language`. Norwegian stays the default and its output does not change by a byte, so every existing test keeps passing.

## Story

As a Host, a Participant or a visitor who reads English better than Norwegian,
I want to switch the app to English on my device,
So that I can make, answer and play a Game in English.

## Boundaries & Constraints

**Always:**
- Locales `nb` (default) and `en`, per device. The `locale` cookie wins; without it, `en` when the first `Accept-Language` tag starts with `en`, else `nb`. `<html lang>` follows (WCAG 3.1.1).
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

**AC3 (e2e)** `Accept-Language: en` without a cookie gives English.

**AC4 (e2e)** In English, a Host registers, creates a Game, writes a Question and makes a shared link; three English devices answer; the Host closes, reviews, locks, sets up Teams, and a reveal on the Host view shows on the TV page, which is English.

**AC5 (NFR-6 · e2e)** axe finds no serious or critical violations on the English landing page, Game page, answer form, Review and TV page; the switch is 44 px with its `lang`; `/spill` and the answer form have no horizontal scroll at 320 px.

**AC6 (integration)** Norwegian is unchanged (the whole suite passes without edits beyond Story 9.2), and a Game created from a Question set in English stores the English texts.

**AC7 (process)** Leftover Norwegian is searched for in every changed file; anything left untranslated is listed below.

</intent-contract>

## Design

**Why no library.** Two languages, a few hundred strings and plurals that need two keys at most. `next-intl` or similar would add a dependency, a provider, a middleware or routing convention and message files in a format the types cannot check as directly. The house solution is about 100 lines: `src/lib/i18n/index.ts` (types, `parseLocale`, `translate`, `makeT`, `localize`), `dict.ts` (the typed pair), `messages.ts` (the merge), `src/server/locale.ts` (`getLocale`, `getT`), `src/components/LocaleProvider.tsx` (`useLocale`, `useT`), `src/app/locale-actions.ts` (`setLocale`) and `src/components/LanguageSwitch.tsx`.

**Dictionary convention.** One file per area (`common`, `landing`, `auth`, `games`, `collect`, `answer`, `review`, `play`), each `dict({ nb: {...}, en: {...} })`. The type requires the English object to have exactly the Norwegian keys. Keys are flat strings prefixed by the area (`"play.miss"`); `common.ts` also holds `error.<CODE>` for every `ErrorCode`. Placeholders are `{name}`; plurals are two keys chosen in code (`...One`, `...Other`). Sentences around an element (`<strong>`, `<code>`, a link) are split into keys, so each language can order its words.

**Where the locale is read.** Only in `getLocale()` on the server. The root layout reads it once, sets `<html lang>` and passes it to `LocaleProvider`, so client components need no prop. Server components and `generateMetadata` call `getT()`. `global-error.tsx`, which replaces the root layout, reads the cookie in the browser.

**Server and validation messages.** Services, zod schemas and the CLI keep producing Norwegian, from the dictionary (`nb["games.titleLength"]`), because the integration tests assert those texts and the logs and CLI are Norwegian. `toFailure(error, locale)` returns the message and every field error in the viewer's locale by looking the Norwegian text up (`localize`); every action passes `await getLocale()`. A message that interpolates a limit is built with the constant in both languages, so the lookup still matches. Client-side validation (the answer form) shows its messages through `localize(useLocale(), message)`.

**The switch.** One button that names the other language in that language ("English" with `lang="en"` on a Norwegian page, "Norsk" with `lang="nb"` on an English one). One button instead of two fits the Host chrome at 320 px next to "Mine spill" and "Logg ut". It is a plain `type="button"` that calls the `setLocale` Server Action in a transition (with `aria-busy` while it runs); the action sets the cookie for a year, and setting a cookie in an action makes Next render the current page again, so the switch keeps the URL and client state (the answer form's unsent Answers). A form would have worked without JavaScript, but it put a second form with a submit button and Next's hidden action input on pages whose tests and assistive-tech paths count on one form; the app needs JavaScript for its forms anyway. It sits in the Host chrome, the Participant chrome, the landing header and the log-in and create-account pages. The TV page has none: it is opened in the Host's own browser and follows the Host's cookie.

**Question sets.** `data/question-sets/protoqa-en.json` has the same sets, ids, source ids, cluster ids and Counts as the Norwegian file, with the English ProtoQA Question texts (four lightly edited: a full stop for a statement, a straight apostrophe, a typo, a missing full stop) and short English Group labels written for the clusters, since the dataset has no labels. `QUESTION_SETS_BY_LOCALE` holds both; `createFromQuestionSet(hostId, input, locale)` takes the Host's locale and copies the texts into the Game, so the Game keeps its language whoever views it. A unit test checks that the English file mirrors the Norwegian one.

**Dates and numbers.** `formatDate(date, locale)` uses `nb-NO` or `en-GB`, still in Oslo time. Counts are plain integers in both languages.

**What is not translated.** Host-written titles, Questions, Group labels and Team names; Answers; Stored rulings and the Judge prompt; the demo Game's invented content (it is data in `data/`); the CLI (`npm run demo`, `judge:*`), which is a developer tool; logs; URL segments. The Board's tie-break stays an `nb` collator so the slot order does not depend on the viewer.

## Code Map

- `src/lib/i18n/*`: the dictionaries and helpers.
- `src/server/locale.ts`, `src/components/LocaleProvider.tsx`, `src/app/locale-actions.ts`, `src/components/LanguageSwitch.tsx`, `src/app/layout.tsx`, `src/app/global-error.tsx`.
- `src/lib/errors.ts`: `MESSAGES` from the dictionary, `toFailure(error, locale)`; every `actions.ts` and the report route pass the locale.
- Every page and component with text; `generateMetadata` for titles.
- `src/lib/question-sets.ts`, `src/server/review/index.ts`, `data/question-sets/protoqa-en.json`.
- Tests: `tests/unit/i18n.test.ts`, `tests/unit/question-sets.test.ts` (mirror check), `tests/e2e/i18n.spec.ts`; `tests/integration/next-mocks.ts` gains `headers()`.

## Verification

- Gates: `npx prettier --check .`, `npm run lint`, `npm run typecheck`, `npm run test` and `npm run test:e2e`; results in "Result" below.
- `playwright.config.ts` now sets `locale: "nb-NO"`. Without a cookie the app follows `Accept-Language`, and Chromium's default `en-US` turned every page English in the first e2e run (the smoke test's `<html lang="nb">` failed). The setting also reaches contexts made with `browser.newContext()`, so no existing test changed. The English specs set the cookie or `locale: "en-GB"` themselves.
- A consequence worth knowing: a Norwegian whose browser's first language is English now gets English until they press "Norsk". That is what NFR-7 (amended) asks for; the cookie then holds their choice.

## Spec Change Log

- 2026-11-29: created and implemented on `epic-10-to-sprak`.

## Result

- Implemented on `epic-10-to-sprak` in commits per area: the foundation, log in and create account, the landing page (with Story 9.2), Mine spill and the Game page, the answer form and link pages, Questions and links, Review, play, then the switch fix, the tests and the documents.
- About 420 keys per language across eight area files.
- Gates on the last commit: `npx prettier --check .` clean, `npm run lint` clean, `npm run typecheck` clean, `npm run test` 864 passed and 1 skipped (50 files), `npm run test:e2e` 126 passed.
- Test changes beyond Story 9.2, both to shared test setup, not to assertions: `playwright.config.ts` sets `locale: "nb-NO"` (see Verification), and `tabThrough` in `tests/e2e/fixtures.ts` follows up to 30 stops instead of 20, because the switch is one more stop and the Question editor with three Questions passed 20. `tests/integration/next-mocks.ts` gained `headers()`.
- The first switch was a form with a submit button. It made `form button[type=submit]` match two buttons on the log-in page and added Next's hidden action input to the landing page's control count, so it became a plain button (see Design). The Host chrome's right-hand row now wraps under the wordmark as one row at narrow widths, since the switch made it too wide for 320 px.
- Checked by eye at 320 and 1280 px in English: the landing page, `/spill` and the Host chrome.
