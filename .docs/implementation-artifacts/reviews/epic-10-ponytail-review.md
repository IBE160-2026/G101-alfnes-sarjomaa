# Epic 10 ponytail review

Scope: `git diff main...HEAD` on `epic-10-to-sprak` (Story 9.2, the Family Feud mention, and Story 10.1, English and Norwegian; eleven commits from `3f59d9b` to `29f3324`, base `a1701d1`). Context: `spec-9-2-mention-family-feud-on-the-landing-page.md` and `spec-10-1-english-and-norwegian.md`. Assumed load: the pilot, a handful of Hosts at a time, each with one group chat of 10 to 30 phones that answer within a few minutes of each other, plus one examiner on one laptop and CI. Nothing was changed except this file.

What this change does: Every text the app writes now exists in Norwegian and English. The texts live in typed dictionaries (`src/lib/i18n/*.ts`), and a cookie set by a language button, or else the browser's `Accept-Language`, picks the language. Services, schemas and the CLI still write Norwegian, and the action boundary turns their messages into English by looking the Norwegian text up in the dictionary. Hosts who pick a ready-made question set get the English ProtoQA texts when their language is English. Story 9.2 adds one sentence that compares Toppsvar with Family Feud to the hero and one non-affiliation line to the footer, in both languages.

I read both specs, the whole i18n module, `errors.ts` and every caller of `toFailure`, `localize`, `formatDate`, `people`/`groups`/`answers`/`place` and `fallbackNotice`. I read the diffs of the answer form, the invite link panel, the team setup, the play hook, the TV board, the landing demo and the page chrome, the new e2e spec and the unit tests, and the README, TRACE and PRD changes. I ran `npm run test` (50 files, 864 passed, 1 skipped, the same as the spec says), `npm run lint` (no issues) and `tsc --noEmit` (clean). I wrote three small scripts in the scratchpad to find unused keys, duplicate texts and untranslated texts. The e2e suite was not run, as asked.

## Judgments you asked for

- **Is hand-rolled the smallest sound approach?** Yes. The module is about 190 lines in seven files (the spec says "about 100", so it grew), and it gives something a library does not give without extra setup: a missing or extra English key is a type error, and `t("play.mis")` does not compile. A library such as `next-intl` would add a dependency, a request config, a provider and JSON message files, and the keys would be plain strings. With two languages, two-key plurals and no routing by language, the house solution is smaller. The one part that is bigger than it needs to be is the error mapping (finding 1).
- **Is the error-text to English mapping a hack that should be keys?** Yes, it is a hack, and keys are the sound design. But it is a contained hack (about 30 lines and eight call sites), it works today, and switching now would touch about 30 sites and about 25 test assertions that compare Norwegian text. My advice is to keep it for this PR, mark it with a `shortcut:` comment and fix one false comment. Details in finding 1.
- **Duplicated entries?** 30 keys repeat a text that another key already holds (about 62 lines in both languages). Thirteen of them are the landing demo copying the real UI's words, and that is the part worth merging. Finding 3.
- **Dead keys?** One: `common.loading`. All 19 `error.*` keys and the other 399 are used. Three dead exports go with it. Finding 4.
- **Test bloat?** Small. The branch adds 374 test lines, 223 of them in one e2e file whose long flow is the only test that proves every clicked control exists in English. About 16 lines repeat other tests. Finding 7.

Checked and found clean:

- **No leftover Norwegian in the app.** I searched `src` for æ, ø, å and for common Norwegian words in quotes, outside the dictionaries. The only hits are the demo data (`src/server/demo.ts`), the sizing data (`src/server/sizing.ts`) and the CLI (`src/cli/judge-smoke.ts`). The spec lists exactly those as not translated.
- **The dictionaries are complete.** The type forces every key into both languages, and the unit test checks placeholders and area prefixes. My own check found 418 keys in each language. Only three English texts equal their Norwegian text, and all three are right ("1 person" twice and "TV – {title}").
- **Every caller passes the language.** All eight `toFailure` calls get the locale (seven in six action files, one in the report route). Every `formatDate`, `fallbackNotice`, `createFromQuestionSet` and every use of `people`, `groups`, `answers`, `groupCount` and `place` passes the locale or `t`. Only tests rely on the Norwegian defaults (finding 5).
- **The privacy sentences are translated faithfully.** `answer.notice` and `landing.anonymity` keep all three claims in English: nobody sees who wrote what, the host still reads the answers as written, and they may go to an external AI service.
- **The locale never reaches stored data.** It is read in `src/server/locale.ts` and used for texts and for choosing the question-set file. It is not written to a table, a log line or an answer, so the anonymity sweep tests need no change. `setLocale` accepts only `nb` or `en`.
- **Norwegian output did not move.** The whole existing suite passes without edits to assertions. The only test-support changes are `playwright.config.ts` (`locale: "nb-NO"`, which is needed or Chromium's `en-US` turns every page English), `tabThrough` going from 20 to 30 stops (one more Tab stop, the switch), and `headers()` in the integration mocks.
- **Language switch keeps the page.** A cookie set in a Server Action makes Next render the current route again, so the URL and the answer form's state stay.
- **Every page now renders per request.** The root layout reads `cookies()` and `headers()`, so the pages that could be static (`/registrer`, `/logg-inn`, the 404 page) are now rendered each time. At the pilot load that costs nothing. The 404 page still does not touch the database.
- **The landing demo follows the language.** `FlowDemo` builds its script from `t` with `useMemo` on the locale, and the text it types comes from the dictionary.
- **Story 9.2 is within its own limits.** The name appears twice (hero and footer), not in the title or the meta description, and the headline, headings and stills are unchanged. `PRD.md` matches `prd.md` (I compared the bodies).
- **No new `.only`, `.skip`, `TODO`, `console` or debug output** in the added test lines.

## Must fix

None.

## Should fix

1. **Error texts become English by looking up their Norwegian wording** (`src/lib/i18n/index.ts:L41-L52`, `src/lib/errors.ts:L63-L75`, `src/components/AnswerForm.tsx:L289-L297`, `src/components/TeamSetup.tsx:L96`, `src/components/RevokeLinkPanel.tsx:L119`)
   - **What this is:** Services and zod schemas throw Norwegian text taken from `nb[...]`. At the action boundary `localize` builds a map from every Norwegian text to its key, finds the key for the message, and returns the English text. A text that is not in the map passes through unchanged. The answer form, the team setup and the revoke panel call `localize` again in the browser.
   - **Problem:** Three concrete costs. First, nothing makes a message go through the dictionary. A future `z.string().min(3, "Skriv minst 3 tegn.")` compiles, passes every Norwegian test, and an English user sees Norwegian. I found no such message today. Second, the rule "one Norwegian text has one English text" now holds for all 418 keys, only so this map is never ambiguous. The unit test at `tests/unit/i18n.test.ts:L30-L36` exists only for that, and it is also the only thing that keeps the 30 duplicates in finding 3 from drifting apart. Third, the code uses two ways for the same job. The answer form, the link page and the close gate keep a key (`error.${result.code}`, `AnswerForm.tsx:L99, L253`, `InviteLinkView.tsx:L42`, `CloseCollection.tsx:L94-L98`), and the comment says it is "so the message follows a language switch". Ten other components show `result.message`, the text from the moment of the request. The false part is a comment: `AnswerForm.tsx:L289-L290` says `localize()` "makes both the viewer's current language", but `localize("nb", text)` returns the text unchanged (`index.ts:L49`). A Participant whose server-side field error is already on screen in English, who then presses "Norsk", keeps the English error.
   - **Fix:** For this PR: add `// shortcut: service and schema messages are matched to the dictionary by their Norwegian text, so a message that is not in the dictionary shows Norwegian to an English viewer; switch to message keys (typed MessageKey constants in the schemas, t(key) in the client) when a third language or a new message arrives` above `localize`, and reword the comment in `AnswerForm.tsx` to say that only Norwegian messages are converted. The sound version, for later: schema constants typed `MessageKey`, `fieldErrors` carrying keys, `t(`error.${code}`)` in clients (already type-checked in `AnswerForm.tsx:L253`), and delete `localize`, `KEY_OF_NB`, the `locale` argument of `toFailure`, the eight `getLocale()` calls and the uniqueness test. The cost is about 25 test assertions that compare Norwegian text today.
   - **If we skip it:** Nothing breaks today. The next person who adds a message by hand ships Norwegian inside the English app, and the tests do not notice.

2. **The language button can throw the whole page into the error screen** (`src/components/LanguageSwitch.tsx:L12-L18`, `src/app/locale-actions.ts:L1-L17`)
   - **What this is:** The button runs the Server Action `setLocale` inside `startTransition` and has no catch.
   - **Problem:** React sends a rejected promise from `startTransition` to the nearest error boundary (React docs, `useTransition`, "Displaying an error to users with an error boundary"). Every other client call to a Server Action goes through `callAction` (`src/components/useFormAction.ts:L10-L19`) so that a lost request shows "no contact" text and never reaches the boundary. Case: a Participant on weak mobile data presses "English" on the answer page. The request fails, and `src/app/svar/error.tsx` replaces the form. The draft is kept in local storage, so the text survives, but the form is gone until "Try again". The switch is in every chrome, including `ParticipantChrome.tsx:L17`. I did not reproduce it in a browser.
   - **Fix:** Drop the Server Action. The cookie is not secret and is already read in the browser by `global-error.tsx`. Write it in the button and refresh: `document.cookie = `${LOCALE_COOKIE}=${other}; path=/; max-age=31536000; samesite=lax`; startTransition(() => router.refresh());`. This keeps `aria-busy`, deletes `locale-actions.ts`, and a failed refresh leaves the new cookie in place for the next navigation. If you keep the action, catch the rejection.
   - **If we skip it:** A press on the button with no signal shows the error screen instead of doing nothing. It is rare, and it happens to the person with the weakest connection.

3. **The landing demo repeats the real UI's words, and 17 more keys repeat across areas** (`src/lib/i18n/landing.ts:L40-L62` and `L101-L123`, `src/lib/i18n/games.ts:L23-L33`, `collect.ts:L19`, `answer.ts:L26`, `review.ts:L11-L13`, `play.ts:L10-L11`)
   - **What this is:** Thirteen `landing.demo*` and `landing.still*` keys hold the same text as a real key: "Utkast" and "Samler inn" (`games.statusDraft`, `games.statusCollecting`), "Lag felles lenke" (`collect.createShared`), "Kopier lenken nå" (`collect.copyNowOne`), "Kopier", "Kopiert", "Lagret", "Svar 1", "Send inn svar", "Svarene dine er lagret.", "{n} personer", "1 person" and "Svarer nå". Three more texts exist three times: "Brødsmulesti" (`games`, `review`, `play`), "Vi finner ikke dette spillet" (the same three) and "Feil:" (`games`, `collect`, `answer`). In all, 30 keys repeat a text, about 62 lines across both languages.
   - **Problem:** The demo is a picture of the real screens. If the Host screen's button changes from "Lag felles lenke" to something else, the demo on the front page keeps the old words and shows a product that does not exist. The unit test does stop a Norwegian text from getting two different English texts, but it does not stop the demo from going out of date.
   - **Fix:** Let `FlowDemo.tsx` and `Stills.tsx` read the real keys for the thirteen, and delete their `landing.*` twins (about 28 lines). Move the three triples to `common.*` (about 12 lines). Leave the other pairs (`games.cancel` and `review.cancel`, `play.startGame` and `games.startGame` and so on): they are two copies each and the test pins them together.
   - **If we skip it:** Nothing breaks. A wording change in the app has to be made twice for the demo, and nobody is told.

4. **Dead code left by the move to the dictionary** (`src/lib/i18n/common.ts:L24, L64`, `src/lib/i18n/index.ts:L4`, `src/lib/errors.ts:L36-L39`, `src/lib/question-sets.ts:L21`)
   - **What this is:** Four things nothing in the app reads any more. `common.loading` ("Laster …" and "Loading …") is not used: the loading skeleton `src/app/spill/loading.tsx` is `aria-hidden` and holds no text. `LOCALES` is exported and used nowhere, because `isLocale` writes out the two values itself. `TOO_FEW_ANSWER_SETS_SHARED` in `errors.ts` was read by `CloseCollection.tsx`, which now uses the key `"error.TOO_FEW_ANSWER_SETS_SHARED"`. `QUESTION_SET_CREDIT` is read only by two tests, since the page now uses `t("games.setCredit")`.
   - **Problem:** Each one has to be kept in both languages or in step with the key it copies, and a reader looks for the place that uses it.
   - **Fix:** Delete the first three (about 7 lines). Let the two tests read `nb["games.setCredit"]` and delete the fourth.
   - **If we skip it:** Nothing breaks. `common.loading` will get translated in a later language for nothing.

## Nice to have

5. **Defaults let a caller forget the language** (`src/lib/errors.ts:L63`, `src/lib/format.ts:L16, L22-L33`, `src/lib/review.ts:L143`, `src/server/review/index.ts:L580`)
   - **What this is:** `toFailure`, `formatDate`, `fallbackNotice`, `createFromQuestionSet`, `people`, `groups`, `answers`, `groupCount` and `place` all default to Norwegian.
   - **Problem:** Every production caller passes the language today (I checked each one). The defaults are there for about 25 test calls (`tests/unit/review.test.ts`, `errors.test.ts`, `game-state.test.ts`, one in `play.test.ts`). A new action that copies the old shape of `toFailure(error)` compiles, and its errors are Norwegian for English users. This is the same silent failure as finding 1.
   - **Fix:** Make the parameter required and pass `"nb"` or `makeT("nb")` in those tests. TypeScript then finds every missing caller.
   - **If we skip it:** Nothing breaks today. A missed argument in a later epic is found by a user, not by the compiler.

6. **The English question-set file repeats the Norwegian file's structure** (`data/question-sets/protoqa-en.json`, 1092 lines; `tests/unit/question-sets.test.ts:L69-L101`)
   - **What this is:** `protoqa-en.json` has the same 1092 lines as the Norwegian file. All 181 groups repeat `cluster` and `count`, and all 25 questions repeat `sourceId`. Only the texts and labels differ.
   - **Problem:** A Count fixed in the Norwegian file (the Norwegian file was edited after it was made, commit `1886bef`) has to be fixed again in the English one. The mirror test catches it, but only after the fact.
   - **Fix:** Store only `{ [sourceId]: { text, groups: { [cluster]: label } } }` for English, about 300 lines, and build the English sets from the Norwegian data in `question-sets.ts` with a merge of about ten lines. Ids, clusters and Counts then cannot differ, so the mirror part of the test goes. Keep the checks on trimmed text and length limits.
   - **If we skip it:** Nothing breaks. It is data, so it costs no reading time, and the test guards the drift.

7. **Two small test repeats** (`tests/unit/i18n.test.ts:L38-L41`, `tests/unit/question-sets.test.ts:L69-L101`)
   - **What this is:** The "translate picks the locale's text" test checks one key in each language. The English question-set `describe` repeats the Norwegian one's checks for trimmed text, length limits and unique labels.
   - **Problem:** The first is already shown by the `localize` test and by every e2e step that finds an English label through `translate`. The second is a second copy of loops that must change together.
   - **Fix:** Delete the first test (4 lines). Run the existing limit loop over both files (`for (const file of [nb, en])`) and drop the copy (about 12 lines).
   - **If we skip it:** Nothing breaks. About 16 lines that must be kept in step.

Verdict: Ship. There is no bug that must be fixed first. Fix 2 before the PR (it is small and it deletes a file), and do the `shortcut:` comment and the false comment from 1. Findings 3 to 7 are cleanup and can follow.

Lean: -95 lines of code and tests possible (about 13 in 2, 40 in 3, 7 in 4, 18 of test lines in 6, 16 in 7), and about -770 lines of data in 6.

Not checked: the e2e suite (asked not to run it), a real browser for finding 2 (the React rule is from the React docs, not reproduced), the CI Postgres job, the deployed pilot, and whether the English question and group texts read well (only their shape, length and Counts were checked, not the wording).

## Second pass (final diff, before merge)

Scope: `git diff origin/main...HEAD` on `epic-10-to-sprak` at `f41e390` (the PR #25 head), read fresh, with extra attention to the fix commits `bf5bded..2df7628`. Assumed load: the same as the first pass (a handful of Hosts, groups of 10 to 30 phones, one examiner, CI). Nothing was changed except this section.

What this change does: The branch still adds Norwegian and English to the whole app, the one-sentence Family Feud comparison to the landing page, and English ProtoQA question sets. The fix commits since the first pass replaced the language button's Server Action with a browser-written cookie and a page refresh, made the `locale` argument required everywhere, stored the English question sets as texts only and merged them with the Norwegian file at load, made the ProtoQA credit follow the Game's language, merged the landing demo's words into the real keys, and reworded some English copy.

Checked: `npm run test` gives 50 files, 870 passed, 1 skipped (first pass: 864 passed). `tsc --noEmit` and `npm run lint` are clean. I did not run the e2e suite as asked. CI on this head ran it on Node 22 and 26 and passed, and the Postgres integration job passed too.

### The fixes, one by one

- **Language switch** (`src/components/LanguageSwitch.tsx:L20-L25`). Correct. The cookie value is one of two constants, so nothing a user types reaches `document.cookie`. `getLocale` still validates it through `isLocale`, so a hand-edited cookie falls back to the browser language. A failed refresh cannot reach an error boundary, because no promise is thrown from the transition. The root layout reads `cookies()` on every request, so `router.refresh()` renders the new language, and the Participant e2e test proves the typed Answer survives with no reload. `src/app/locale-actions.ts` is gone and nothing in `src` or `tests` still names `setLocale`. I checked one risk specifically: `GlobalError` renders the chrome with this button, and `useRouter()` throws when no router is mounted. In Next 16.4.6 the root error boundary sits inside `AppRouterContext.Provider` (`node_modules/next/dist/client/components/app-router.js:L415-L453`), so the button works there. The unit test mocks `useRouter`, so it would not have shown a problem either way.
- **`setLocaleOf`** (`src/lib/question-sets.ts:L46-L52`, `src/app/spill/[id]/play-page.tsx:L192-L194`). Correct for every Game that can exist today. A Game from a set is born in `ready`, and `questions.save` locks the questions after draft, so the stored text is exactly one of the file's texts. `view.question` is never empty. No text is equal in both files (I compared all 25). One unit test and one integration test (Norwegian set to an English viewer and the reverse) cover it. See finding 1 for the one weak spot, which is only in a comment.
- **`protoqa-en.json` merged at load** (`src/lib/question-sets.ts:L20-L36`). Correct. I checked the data directly: the English file has the same 5 sets, 25 questions and every cluster of the Norwegian file, no extra keys, and 320 lines instead of 1092. A missing key would throw when the module loads, and the unit test compares the key sets exactly, so CI would catch it before a user does. The four edits that `data/protoqa/ATTRIBUTION.md` lists (r1q5, r2q6, r1q17, r2q7) are exactly the four differences between the English texts and the source file's `question.original`, so the licence note is accurate.
- **Required `locale` parameters** (`toFailure`, `formatDate`, `fallbackNotice`, `createFromQuestionSet`, `people`, `groups`, `answers`, `groupCount`, `place`). Correct. `tsc` finds no caller without one, and the test calls that used the defaults now pass `"nb"`. `groupCount` also lost its default for `adjusted`, and its callers compile.
- **Dictionary and key changes.** Correct. The four dead items from the first pass are gone (`common.loading`, `LOCALES`, `TOO_FEW_ANSWER_SETS_SHARED`, `QUESTION_SET_CREDIT`). All 405 keys are used: 396 appear literally in `src`, and the other nine are the `error.*` codes built as `` `error.${code}` `` (`AnswerForm.tsx:L253`, `InviteLinkView.tsx:L42`, `errors.ts:L33`). The thirteen landing demo twins now read the real keys, and no `landing.*` key is left unused. The unit test that keeps one Norwegian text on one English text still passes with the new `games.setCreditEn`.
- **English copy against tests.** Correct. The English e2e spec builds every label with `en("key")`, so a reworded text cannot go stale in it. The only literals left are the two buttons "English" and "Norsk" and the user's own input. The Norwegian specs were not touched by the copy changes. The reworded error texts still pass through `localize`, because their Norwegian side did not change.

### Must fix

None.

### Should fix

None.

### Nice to have

1. **The `setLocaleOf` shortcut names the wrong trigger** (`src/lib/question-sets.ts:L46`)
   - **What this is:** The `shortcut:` comment says to store the set's language on the Game "if a text ever reads the same in both files".
   - **Problem:** The more likely way to break it is the opposite. A Game keeps its own copy of the question texts for up to 14 days. If someone fixes a typo in `protoqa-en.json` and deploys while an English set Game exists, that Game's texts match neither file. `setLocaleOf` then answers `"nb"`, and the TV page credit says "translated and adapted" for a Game that was only adapted. It is a small mis-credit, never a missing credit, and Norwegian Games are not affected because `"nb"` is also the fallback.
   - **Fix:** Add "or a text in either file is edited while Games from it exist" to the comment. No code change.
   - **If we skip it:** The next person who edits a question text does not know this reads the Game's language from the text.

2. **A cookie written by the page can expire early in Safari** (`src/components/LanguageSwitch.tsx:L23`)
   - **What this is:** The first version let the server set the cookie. The fix writes it with `document.cookie`.
   - **Problem:** Safari limits cookies written by page scripts to 7 days (this is WebKit's tracking-prevention rule; I did not reproduce it). A Host with a Norwegian iPhone who pressed "English" sees Norwegian again after a week without visiting, and presses the button once more. Participants stay for minutes, so only a returning Host can notice it.
   - **Fix:** None needed. Going back to a server-set cookie would bring back the failure the fix removed. If it is ever reported, note it in the README's language section.
   - **If we skip it:** Nothing breaks. At most one extra press per week on Safari.

3. **Three texts still exist three times each** (`src/lib/i18n/games.ts:L24-L25, L34`, `play.ts:L10-L11`, `review.ts:L11-L13`, `collect.ts:L19`, `answer.ts:L26`)
   - **What this is:** "Brødsmulesti" (and "Breadcrumb"), "Vi finner ikke dette spillet" and "Feil:" each have a key in three areas. This is the part of first-pass finding 3 that was left, on purpose, because the unit test pins each triple together.
   - **Problem:** Six keys per language that must change together.
   - **Fix:** Three `common.*` keys instead of nine (about 12 lines in both languages). Optional.
   - **If we skip it:** Nothing breaks. A reword is made in three places, and the unit test fails if one is missed.

Verdict: Ship. Every first-pass finding is fixed or deliberately left (3, the triples), and the fixes added no bug, no new dependency and no dead code. The three notes above are a comment, a browser quirk to accept and an optional cleanup.

Lean: -12 lines possible (finding 3, optional); the fix commits themselves left the branch about 470 lines smaller (mostly the English data file).

Not checked: the language switch pressed on the global error screen in a real browser (no test triggers it, and I only read the router code), whether the English question and label wording is good (shape, limits and Counts only), and Safari's cookie cap (from WebKit's published behavior).
