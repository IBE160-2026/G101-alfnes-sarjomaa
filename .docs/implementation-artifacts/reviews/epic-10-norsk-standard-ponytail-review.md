# Epic 10 (Norwegian default) ponytail review

Scope: `git diff origin/main...HEAD` on `epic-10-norsk-standard` (three commits, `563c1c0` to `fa23369`, 17 files, +83 -47). Context: the amended AC3 and the 2026-11-30 entry in the Spec Change Log of `spec-10-1-english-and-norwegian.md`. Assumed load: the pilot, a handful of Hosts at a time, a group chat of 10 to 30 phones per Game, one examiner on one laptop, and CI. Nothing was changed.

What this change does: Norwegian is now the language of every device that has not pressed the "English" button. Before, a browser that asked for English (`Accept-Language: en...`) got English with no choice made. Now `parseLocale` looks at the `locale` cookie only (`nb` or `en`, anything else gives `nb`), the server no longer reads request headers for the language, and the error page no longer asks the browser for its language. The tests, the PRD, the spec, the architecture spine, EXPERIENCE, the README and TRACE say the same.

I traced the language from the browser to the page: the cookie is written by `LanguageSwitch.tsx:L23` with `document.cookie` (no `HttpOnly`, `path=/`, one year), read on the server by `getLocale` (`src/server/locale.ts:L7-L8`), used by the root layout (`src/app/layout.tsx:L35`, `<html lang>`), by `getT` (41 call sites), by `generateMetadata`, and by the usage report route (`src/app/api/spill/[gameId]/rapport/route.ts:L25`). I read the error page, the proxy (`src/proxy.ts`, which reads no language), the Playwright config and fixtures, the mock file, and every caller of `parseLocale`. I grepped `src`, `tests`, the docs and the wiki for `headers(`, `Accept-Language`, `navigator.language`, `nb-NO`, `en-US` and "first language".

Checked and found clean:

- **No caller passes a second argument.** `parseLocale` has two callers: `src/server/locale.ts:L8` and `src/app/global-error.tsx:L16`. Both pass one value. `npm run typecheck` is clean, so a leftover second argument would have failed there.
- **Nothing reads `Accept-Language` any more.** The only `accept-language` text left in `src` is the comment at `src/lib/i18n/index.ts:L16`. There is no `headers()` call from `next/headers` in `src` (the four imports are `cookies` only: `locale.ts`, `auth/index.ts`, `spill/page.tsx`, `spill/[id]/actions.ts`). `next.config.ts:L11` has a `headers()` function, which sets response headers and is not the request API. The proxy does not touch the language, so the cookie is the only input, as the spec says.
- **The error page still renders the right language.** `global-error.tsx:L13-L21` reads `locale` from `document.cookie`. The cookie is written by `document.cookie` in `LanguageSwitch.tsx:L23`, so it is not `HttpOnly` and the browser can read it at any path. The regex `(?:^|; )locale=(\w+)` matches `nb` and `en`. A missing or odd value now goes through `parseLocale` and gives `nb`. On the server pass (`typeof document === "undefined"`) it still says `nb`. That server/client difference existed before this change and now shows up only for a device with the `en` cookie, not for every English browser, so this change makes it rarer.
- **The mocks lost nothing that was used.** `tests/integration/next-mocks.ts:L25-L27` now has `cookies` only. All 17 integration files that mock `next/headers` use this one object, and no code under test calls `headers()` from `next/headers`. `npm run test` passes, which would fail with "headers is not a function" otherwise. The header comment at `next-mocks.ts:L3-L4` still says "next/headers" and that is right.
- **The Playwright override is not needed any more.** `playwright.config.ts:L46` no longer sets `locale: "nb-NO"`, so Chromium sends `en-US` in every spec. The new e2e test (`tests/e2e/i18n.spec.ts:L135-L153`) sets `en-GB` itself and shows that `Accept-Language: en-GB` and no cookie gives `<html lang="nb">`, the Norwegian `h1`, and that "English" still switches the page. That is the proof, and it is the only one that can be. The three specs that call `browser.newContext()` (`invite-link-page`, `close`, `tv`) now run with the browser's own locale, and none of the app code depends on it: `src/lib/format.ts`, `src/lib/review.ts` and `src/lib/ranking.ts` pass an explicit locale to every `Intl` call, and the only `type="number"` input (`InviteLinkPanel.tsx:L221`) takes a whole number.
- **The unit test says what changed.** `tests/unit/i18n.test.ts:L40-L46` covers `en`, `nb`, no cookie, an unknown value and an empty value. The old cases for `Accept-Language` are gone, with their second argument.
- **Docs agree with each other.** PRD NFR-7 (`prd.md:L474`), the amendment note at the top (`prd.md:L28`) and §11 (`prd.md:L688-L692`) say the same. `PRD.md` has the same body as `prd.md` (checked with the same `diff` that `scripts/sync-brief.sh` uses, without running the script). The spec has the new rule at "Approach", "Always", AC3, Verification and the Change Log; the epics file has AC3; EXPERIENCE has the language rule; the architecture spine has the Locale convention; the README (`L204-L208`) says "alltid på norsk, uansett hvilket språk nettleseren ber om"; TRACE (`L537-L538`) says the new unit and e2e cases. The spec keeps what used to be true, marked "Was" or "until 2026-11-30", which is what an amendment should do.
- **The wiki is handled on `main`, not here.** The 2026-11-30 decision row and the changed 2026-11-29 row are in `da6bddf` on local `main`, which this branch does not contain. That follows the repo rule (docs on `main`, code on the epic branch).
- **PR text matches what I ran.** `prompting/fase-4-implementering/pr/pr-epic-10-norsk-standard.md` says 871 passed and 1 skipped; I got 50 files, 871 passed, 1 skipped (872). Lint and typecheck are clean, `prettier --check` is clean on the touched code and PR text, and `git diff --check` finds no whitespace error.
- **Users who already chose a language keep it.** The cookie still wins and lasts a year. Only a device that never pressed the button changes (English to Norwegian), which is the product owner's decision. No migration, no schema change, no new variable.
- **No leftovers.** The added lines hold no `.only`, `.skip`, `TODO`, `console` or `debugger`, and no new `shortcut:` comment.

## Must fix

None.

## Should fix

None.

## Nice to have

1. **The spec's Result section still says the old test setup** (`.docs/implementation-artifacts/spec-10-1-english-and-norwegian.md:L106`)
   - **What this is:** The "Result" bullet "Test changes beyond Story 9.2" says that `playwright.config.ts` sets `locale: "nb-NO"` and that `tests/integration/next-mocks.ts` gained `headers()`.
   - **Problem:** Both are gone after this branch. The "Verification" bullets just above (`L92-L93`) were marked "Removed 2026-11-30" and "No longer true from 2026-11-30", and the Change Log (`L99`) lists both removals, but this one bullet was left as it was. A reader who starts at "Result" sees a Playwright override that does not exist.
   - **Fix:** Add `*Both removed 2026-11-30 (see the Spec Change Log).*` at the end of the bullet. One sentence, same style as `L92`.
   - **If we skip it:** Nothing breaks. The Change Log still tells the truth, and the bullet reads as the state on 2026-11-29.

Verdict: Ship.

Lean: no lean findings. The branch removes about 15 more lines of code than it adds (`parseLocale` lost an argument and a `split`, `getLocale` lost a `Promise.all`, the mock lost `headers()`, the config lost a four-line override).

Not checked: the Playwright e2e suite (not run, as asked; the PR text says 128 passed, and the new e2e test for AC3 was only read), the live pilot on Vercel (a Norwegian-speaking visitor with an English browser and no cookie now sees Norwegian; a visitor who saw English by default before sees Norwegian after the deploy), and the hydration of `global-error.tsx` in a real browser with the `en` cookie.
