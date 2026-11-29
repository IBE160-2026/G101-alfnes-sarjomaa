# Story 9.1 code review (bmad-code-review)

- **Date:** 2026-11-29
- **Scope:** `git diff main...epic-9-landingsside`, which covers Story 9.1 (launch-style landing page) and the signed-in fix on `/`. Nine commits, from `0276298` to `758200a`, on the merge base `341bfd5` (the spec's `baseline_revision`).
  - 295 files changed, +38,103/-70. Of these, 260 files (+31,900) are vendored skills under `.claude/skills/{stageshow,hallmark,impeccable,design-taste-frontend}`.
  - The diff was reviewed in three parts:
    - The app part went to the four reviewer layers: everything outside `.claude/skills/` and `src/components/stageshow/`, without the PNGs. That is 1,662 lines, about 75 kB, and covers `page.tsx`, `FlowDemo.tsx`, `Stills.tsx`, `landing.css`, `eslint.config.mjs`, the tests, the spec, `epics.md`, `sprint-status.yaml`, `CLAUDE.md` and `README.md`.
    - The sixteen copied kit files in `src/components/stageshow/` (4,918 lines) were compared with the vendored source in triage, not by the layers (see "Verified clean").
    - The vendored skills were checked in triage for hooks, downloads, secrets, licences and auto-invocation (see "Verified clean").
- **Mode:** `full`. The diff was checked against:
  - `spec-9-1-landing-page.md`, with its Always and Never lists, AC1 to AC8, and the sloplint and impeccable sections. The spec asks for this follow-up review (`followup_review_recommended: true`);
  - `DESIGN.md` and `EXPERIENCE.md` (the spec's `context`);
  - PRD §6.3 and FR-17;
  - `CLAUDE.md`, «Design».
- **Layers:** Blind Hunter, Edge Case Hunter, Verification Gap and Acceptance Auditor. All four completed and none failed.
- **Focus asked for by the orchestrator:**
  - the session check on `/`: what a visitor with an expired or invalid cookie sees, and whether that is acceptable;
  - the kit's client bundle on `/`;
  - accessibility: WCAG 2.1 AA, reduced motion, the pause control (2.2.2), and the `aria-hidden` demo;
  - product truth, and PRD §6.3;
  - the licence and credit for the copied kit;
  - the ESLint rules turned off for the kit folder;
  - the vendored skills: no hooks, no automatic downloads or binaries, no secrets, licences present, nothing that runs by itself for group members;
  - the size of the hand-in zip.
- **Triage:**
  - Every claim was checked at the cited lines, and past the diff where needed:
    - `src/server/auth/index.ts` (`hasSessionCookie`, `requireHost`, `logOut`), `src/server/auth/session.ts` (`readSession`, cookie options), `src/proxy.ts`, `src/app/spill/layout.tsx`, `src/app/logg-inn/page.tsx`, `src/app/not-found.tsx`, `src/components/AccountForm.tsx`;
    - in the kit: `stage.tsx` (`still`, poster, `IntersectionObserver`, `visibilitychange`), `reduced-motion.ts`, `act.ts` (`checkSeam`), `util.ts` (`isDev`);
    - the test setup: `tests/e2e/fixtures.ts`, `tests/e2e/visual-foundation.spec.ts` and `playwright.config.ts` (Desktop Chrome, so 1280 px);
    - `tsconfig.json`, the ESLint ignores and `.prettierignore` (all three leave `.claude/` out);
    - `src/lib/limits.ts` (`ANSWER_SETS_MAX = 50`), PRD §6.3 and FR-17;
    - the screenshot `docs-assets/skjermbilder/forside-375.png`.
  - **Bundle:** `FlowDemo.tsx` and `Stills.tsx` were bundled with the repository's own esbuild into a scratch directory, minified, with React external and `NODE_ENV=production`.
    - JavaScript: 50 kB minified, 20 kB gzip, across the shared kit chunk and the two entries.
    - CSS: about 32 kB minified, 7.5 kB gzip.
    - Only `/` imports it.
  - **Zip:** `git archive` of `main` and of `HEAD` into a scratch directory, as `scripts/make-zip.sh` does: 9.38 MB on `main` and 10.43 MB on this branch, so 1.05 MB more.
  - No dev server, build or e2e run was started. Another agent was using the e2e ports, and the worktree has no `node_modules`.
- **Test run:** none in this review. The spec records the author's run on `ce709ad`:
  - Prettier, lint and typecheck clean;
  - `npm run test`: 844 passed, 1 skipped;
  - `npm run test:e2e`: 116 of 117 passed, on ports 3200/3201 (finding 15).
- **No fixes were applied.** No source file, story spec, `deferred-work.md` or sprint status was changed. The step-04 write-back to the story file was skipped on purpose, because this run was asked to triage and report only.

## Summary

| Severity | Count | Routing |
|---|---:|---|
| High | 0 | |
| Medium | 1 | 1 patch |
| Low | 18 | 12 patch, 3 decision needed, 3 defer |
| Rejected | 5 | see the last section |

The layers raised 41 findings: Blind Hunter 15, Edge Case Hunter 12, Verification Gap 6 and Acceptance Auditor 8. The Acceptance Auditor also listed what it found in line with the spec. Triage added three findings of its own (13, 18 and 19), merged findings with the same cause into 19 entries, and rejected 5.

### Verified clean (checked in triage, not only claimed by a layer)

- **The session check on `/` is safe, and its stale-cookie behaviour is acceptable.**
  - `hasSessionCookie()` only checks that the cookie `toppsvar_session` exists. It reads no value and no DB, and it decides nothing about access.
  - Every Host page still runs `requireHost()` in `spill/layout.tsx` and in the page, and that call checks the session row.
  - The cookie is `httpOnly`, so its presence reveals nothing to scripts.
  - `/` calls `await connection()`, so it is rendered per request. The signed-in variant is never cached and served to another visitor.
  - **An expired or unknown cookie** shows "Gå til mine spill" in the header, the hero and the close. A click on it goes to `/spill`, and `requireHost` sends the visitor to `/logg-inn?utlopt=1` (expired) or `/logg-inn` (unknown).
  - The login form links to `/registrer` (`AccountForm.tsx:29`), so someone without an account can still get there in two clicks.
  - Logging in replaces the cookie, and "Logg ut" deletes it.
  - The worst case is a misleading label. No data or access is exposed, and the 404 page has had the same pattern since Story 1.3.
  - One detail makes it last longer than the code comment suggests (finding 16).
- **The kit is copied faithfully, with licence and credit.**
  - Each of the sixteen files in `src/components/stageshow/` was run through Prettier from `.claude/skills/stageshow/kit/` and compared with the copy. Fifteen differ by exactly one line, the MIT header. `stage.tsx` differs by four lines: the header and the moved `eslint-disable` comment the spec mentions.
  - `src/components/stageshow/LICENSE` holds the full MIT text (Copyright (c) 2026 Benji Taylor), and every file names it in the header.
  - The footer says "Animasjonene er laget med Stageshow (MIT-lisens)". MIT requires only the notice in the copies, and that is there.
  - The kit makes no network call and no dynamic `import()`, and it does not use `lucide-react`.
  - `console.warn` runs only when `NODE_ENV !== "production"`. `console.error` runs only when a script throws.
- **The ESLint override is narrow.** Six rules are turned off, and only for `src/components/stageshow/**`. The landing files in `src/components/landing/` stay under the full rule set. The cost is that the kit folder must stay a copy of upstream, because an edit there is not linted for those six rules.
- **Bundle and runtime cost on `/` are acceptable.**
  - The kit adds about 20 kB of gzipped JavaScript and 7.5 kB of gzipped CSS, and only `/` loads it.
  - The stage stops when it is off screen (`IntersectionObserver`) and in a hidden tab (`visibilitychange`). Under reduced motion it runs no script at all.
  - All selectors in `landing.css` and the kit CSS have the prefixes `fd-`, `fr-`, `fb-` or `ss-`, or sit inside `:where(.ss-stage)`. So nothing leaks into app pages if the stylesheet stays loaded after a client navigation.
- **Accessibility basics hold.**
  - All three stages are `aria-hidden`, and nothing focusable is inside them. The kit uses no portal, so the cursor stays inside the hidden subtree.
  - The pause button sits outside the hidden subtree, is at least 44 px high and changes its label.
  - The kit's `still` flag drives `data-still`, the poster state and the stopped script all at once (`stage.tsx:179-182`, `:528-531` and `:727`).
  - The gaps are in the tests and in the first paint (findings 2, 3 and 8).
- **Product truth and PRD §6.3.**
  - "Opptil 50" is `ANSWER_SETS_MAX`.
  - The anonymity line is the answer form's own text, and the sentence after it says the Host still reads the Answers and that they may go to an external AI service.
  - "Svarene dine er lagret.", "Send inn svar", "Lag felles lenke", "Kopier lenken nå" and "Samler inn" are the app's own strings.
  - No testimonial, logo, customer or number is invented, and the page never names or imitates the TV show.
  - The one claim that goes too far is in section 4 (finding 6).
- **The vendored skills run nothing by themselves.**
  - No `SKILL.md` frontmatter in the diff has `hooks:`.
  - The diff adds no `settings.json`, `.claude-plugin/`, `package.json`, shell script or executable file.
  - `.claude/` is left out of `tsconfig.json`, ESLint and Prettier, so the kit's `index.ts`, which imports the omitted `../brands`, never reaches typecheck.
  - **Hallmark keeps three Node scripts.** None of them installs anything, and each runs only when called by hand:
    - `sloplint.mjs` only reads files. It writes `.hallmark/` only with `--before`.
    - `sloplint-render.mjs` loads a `puppeteer-core` that is already installed, if one exists. Its only shell call is `npm root -g`.
    - `theme.mjs` writes `.hallmark/log.json` and `.hallmark/salt` when it deals a theme. It fetches images, only from `upload.wikimedia.org`, only on `photos --save`, and that command cannot work here because `photos.json` is left out.
  - **Left out, as `VENDORED.md` says:** the hook installer and the hook itself, the Together AI image script, the self-installer and the capture tools.
  - Stageshow has no scripts, and Impeccable's update changes only text in `SKILL.md` and seven reference files.
  - **No secrets:** a search of the added lines for key patterns (`sk-`, `AKIA`, `ghp_`, private-key blocks, `api_key = "…"`) found only the variable *name* `TOGETHER_API_KEY` in prose.
  - **Licences:** `LICENSE` is present in `hallmark/` (MIT), `stageshow/` (MIT, plus `NOTICE.md` about trademarks) and `impeccable/` (Apache 2.0 with `NOTICE.md`). Stageshow's `kit/brands/` and `assets/app-icons.ts`, which are not MIT, are left out.
  - Auto-invocation by description is the one open point (finding 19).
- **The hand-in zip grows by about 1 MB (9.4 to 10.4 MB).** That is acceptable. Most of it is the vendored skills (Hallmark about 1.2 MB and Stageshow about 1.0 MB unpacked) and the two new screenshots (265 kB). The 5.3 MB of theme photos and the 450 kB `photos.json` were left out on purpose.
- **The old screenshot is not referenced anywhere.** `forside.png` was deleted, and no tracked file links to it.

## Findings

### Medium

#### 1. The horizontal-scroll test cannot fail, because the page clips itself

- **Location:** `src/app/page.tsx:35` (`<div className="overflow-x-clip">`); `tests/e2e/landing.spec.ts:17-22` and `:121-126`.
- **Source:** Blind Hunter, Verification Gap and Acceptance Auditor.
- **What happens:**
  - `noSideScroll` compares `document.documentElement.scrollWidth` with `clientWidth`.
  - The whole page sits inside an `overflow-x: clip` root, so content that is too wide is cut off instead of widening the document. All four width tests (320, 375, 1440 and 1920 px) would pass with the headline, the main action or the board cut off at the right edge.
  - The spec leans on this test in place of Hallmark's Floor rule 4 ("the e2e test checks for horizontal scroll at four widths"), so AC6 has no real guard today. The screenshots show the page is fine now. The point is that a regression would not be caught.
- **Fix:** keep the document check, and add a check of the content: no visible element in `header, main, footer` outside the stages has `getBoundingClientRect().right > document.documentElement.clientWidth + 1`. The stages already clip on purpose, so leave out `.fd-stage *`.

### Low

#### 2. AC5 is not tested as written

- **Location:** `tests/e2e/landing.spec.ts:128-137`; `tests/e2e/visual-foundation.spec.ts:136-149` (`["/", "main a"]`); `tests/TRACE.md` (the new landing line); spec, "Audit" ("axe clean at two widths and both session states").
- **Source:** Blind Hunter, Edge Case Hunter, Verification Gap and Acceptance Auditor.
- **What happens:**
  - **No axe run on `/` signed in at 1280 px.** AC5 asks for axe at 1280 and 375 px, signed out and signed in. Signed out at 1280 is covered by `visual-foundation.spec.ts` (Desktop Chrome). The new test runs both session states only at 375. The wide signed-in page, with three "Gå til mine spill" links, is never checked, and the spec's audit claims it was.
  - **The 44 px check skips the only button.** It measures `main a`, so the pause button, the one new control in `main`, is not measured. It passes today because of `min-h-11`, but nothing would catch its removal.
- **Fix:**
  - In the signed-in half of the landing axe test, run axe at 1280 as well, for example by calling `setViewportSize({ width: 1280, height: 800 })` and checking again.
  - Change the selector to `"main a, main button"`.

#### 3. axe never sees the demo's later states

- **Location:** `tests/e2e/landing.spec.ts:77-106` (the reduced-motion test runs no axe); `src/components/landing/landing.css:164` and `:267`.
- **Source:** Verification Gap.
- **What happens:**
  - Both axe runs on `/` start right after `goto`, when the demo is at or near `INITIAL`. At that point the link list and the confirmation have `opacity: 0`, so axe skips them.
  - A contrast regression in `.fd-link`, `.fd-done` or "Kopiert" would ship. The spec's critique shows this already happened once inside the stage (fix 2).
- **Fix:** add `expect(await seriousViolations(page)).toEqual([])` at the end of the reduced-motion test, where the poster shows every state.

#### 4. The 1280 px axe test on `/` skips the helper that waits for transitions

- **Location:** `tests/e2e/visual-foundation.spec.ts:180-191`; `tests/e2e/fixtures.ts` (`seriousViolations`); `landing.css:59-61` and `:133-135`.
- **Source:** Verification Gap (other findings).
- **What happens:**
  - The test calls `new AxeBuilder({ page }).analyze()` directly.
  - The suite's `seriousViolations` helper waits for running animations, because axe once reported false contrast failures on colours caught mid-fade.
  - `/` now runs a looping demo with 150 to 420 ms colour and opacity transitions (`.fd-badge`, `.fd-button`, `.fd-saved`, `.fd-links`, `.fd-done`, `.fd-phone`). A run that lands mid-transition can fail in CI for no real reason.
- **Fix:** use `seriousViolations(page)` for `/` in that loop, as `landing.spec.ts` does.

#### 5. The updated register-link check passes with no link at all

- **Location:** `tests/e2e/visual-foundation.spec.ts:76-79`.
- **Source:** Blind Hunter and Edge Case Hunter.
- **What happens:**
  - The old assertion required the link to exist. The new `for … of (await ….all())` loop checks each `href`, so with zero links it never runs.
  - `landing.spec.ts` checks `toHaveCount(2)`, so coverage exists elsewhere. This test, though, no longer proves what its title says.
- **Fix:** add `await expect(page.getByRole("link", { name: "Opprett konto" })).toHaveCount(2);` before the loop.

#### 6. Section 4 states the AI merge as unconditional

- **Location:** `src/app/page.tsx:100-104` ("En språkmodell slår sammen «Ullsokker» og «ullsokkar» …").
- **Source:** Blind Hunter and Acceptance Auditor.
- **What happens:**
  - Without a model key, or when the Judge fails, FR-17 gives one Group per distinct normalised text, so "Ullsokker" and "ullsokkar" stay apart.
  - The examiner runs the app without keys. Demo mode uses stored rulings, but a plain local run does not.
  - The spec's own rule is that "the claim is not stronger than the product", and section 3 already hedges ("kan bli sendt").
- **Fix:** soften the verb ("En språkmodell kan slå sammen …" or "… foreslår å slå sammen …"). The rest of the sentence, about the Host's tools, is true without a model.

#### 7. A signed-in Host still sees the demo login hint

- **Location:** `src/app/page.tsx:63-75`.
- **Source:** Blind Hunter.
- **What happens:** with `DEMO_MODE`, the hero tells a visitor who is already signed in to "logg inn som … med passordet …", next to the "Gå til mine spill" button that AC2 added.
- **Fix:** `{env.DEMO_MODE && !signedIn && (…)}`. The Notice stays for visitors, as the spec requires. Check that `demo.spec.ts` asserts the Notice only when signed out.

#### 8. The pause button is in the server HTML, so it flashes under reduced motion and does nothing without JavaScript

- **Location:** `src/components/landing/FlowDemo.tsx:196-205`; `src/components/stageshow/reduced-motion.ts:10` (`useState(false)`).
- **Source:** Blind Hunter, Edge Case Hunter and Acceptance Auditor.
- **What happens:**
  - `useReducedMotion()` returns `false` until its effect runs. So the server renders "Stopp animasjonen" and the `INITIAL` scene for everyone.
  - Under reduced motion, the button shows until hydration and then disappears, and the content below it moves up.
  - AC3's `toHaveCount(0)` retries until it passes, so the flash is not caught.
  - With JavaScript off, the button stays and does nothing. The audit's claim of "no dead controls" is wrong for that case.
- **Fix:** give the button a class, and hide it in CSS until the client says otherwise. For example, add `@media (prefers-reduced-motion: reduce) { .fd-pause { display: none } }`, plus `.fd-pause { display: none }` unless `[data-js]` is set on a shared ancestor. The `data-js` attribute is already set on mount, so the selector can be `.fd-demo:not([data-js]) .fd-pause`, with the attribute moved up one level.

#### 9. The faux UI has its own type scale, and the stage scales it below 14 px (decision needed)

- **Location:** `src/components/landing/landing.css`, the `font-size` literals at 15, 17, 19, 22, 26, 28, 30 and 40 px; `.fr-box { border-radius: 4px }`; `.fd-link` with its own monospace stack. `stage.tsx:738` (`transform: scale(…)`).
- **Source:** Blind Hunter and Acceptance Auditor.
- **What happens:**
  - The spec says "Colours and type are DESIGN.md tokens only", "No new … radius", and in the Code Map "every value a token". The type scale in `globals.css` is 14, 16, 18, 24 and 32 px plus the TV sizes, and the smallest radius is 6 px.
  - The stage also scales its design down with a transform. At the `lg` breakpoint the hero is about 0.78 of design size, so 14 px labels show at about 11 px. That is an estimate, not a measurement. `textBelow14px` reads the computed `font-size` and cannot see the transform.
  - Everything affected is inside `aria-hidden` illustrations, with the real text beside them.
- **Choice:**
  - (a) Accept that illustrations are drawn at design size and scaled. Then record that as an exception to the token rule and to UX-DR1 in the PR description, and replace the three non-colour literals that do have tokens: the 4 px radius with `--radius-sm`, and the monospace stack with the theme's `font-mono` stack.
  - (b) Move every faux-UI size onto the type tokens.
  - (a) is cheaper and honest.

#### 10. On desktop the demo loop restarts with no visible cause (decision needed)

- **Location:** `src/components/landing/FlowDemo.tsx:70-72` (`set({ phone: false })`) and `:140-148` (the wide style ignores `s.phone`); `src/components/stageshow/act.ts:881-897` (`checkSeam`).
- **Source:** Edge Case Hunter.
- **What happens:**
  - The spec says the reset has a cause, because the phone steps back before the loop restarts. That is true only in the compact layout.
  - In the wide layout the phone has a fixed position, so `phone: false` changes nothing visible. Every 13 s the whole scene cuts hard from the finished story back to an empty draft.
  - The script also ends with `q`, `saved`, `shared`, `copied`, `a` and `sent` still different from `INITIAL`. So in development the kit logs a "loop seam" warning on every loop.
- **Choice:**
  - (a) Give the wide phone a small step back as well, for example `transform: s.phone ? "none" : "translateX(24px)"` with an opacity dip. Then end the script with `await a.set({ ...INITIAL })` while the phone is away.
  - (b) Accept the cut, and fix only the seam warning by resetting to `INITIAL` at the end.
  - Either way, the spec's sentence should match the result.

#### 11. On mobile the still poster hides the copied link behind the phone (decision needed)

- **Location:** `src/components/landing/FlowDemo.tsx:136-142` (compact phone at `top: 210`); `docs-assets/skjermbilder/forside-375.png`.
- **Source:** Edge Case Hunter. Confirmed on the committed 375 px screenshot.
- **What happens:**
  - In the compact layout, the poster has `phone: true`, and that puts the phone at `left: 98, top: 210`. It covers "Lag felles lenke", the link row and "Kopiert".
  - AC3 says the poster "shows the whole story ("Kopiert", …)". The e2e test checks it only at 1280 px, and `toBeVisible` does not detect overlap anyway.
  - Mobile visitors with reduced motion, or who press "Stopp animasjonen", see the Question and the answered phone, but never see the link being copied.
- **Choice:**
  - (a) Accept it. The phone coming forward over the page is the compact design, and the section text says the rest.
  - (b) Move the phone lower in the compact poster (about `top: 330`), so the link row shows above it.

#### 12. The two stills disagree about the same Question

- **Location:** `src/components/landing/Stills.tsx` (`ReviewStill`: Ullsokker 4, Kortstokk 3, Tøfler 1; `TILES`: Ullsokker 4, rank 3 "Sjokolade og godteri" 3).
- **Source:** Blind Hunter.
- **What happens:**
  - Both stills show "Hva tar du alltid med på hytta?". The board's rank 3 is a Group that does not exist in Review, and Kortstokk, which is rank 2 in Review, is missing from it.
  - Review also has Ullsokker and Tøfler selected for a merge, so the merged Group on the board should count 5, not 4.
  - It is decoration, but the page sells "you have the last word". A careful reader sees two different games.
- **Fix:** take the board tiles from the Review data after the merge shown: "Ullsokker" 5, then "Kortstokk" 3. Or select two Groups in Review that the board then shows merged.

#### 13. `.hallmark/` is not in `.gitignore`

- **Location:** `.gitignore`; `.claude/skills/hallmark/scripts/sloplint.mjs:4173` (`.hallmark/before.json`); `theme.mjs:82` and `:150-152` (`.hallmark/log.json`, `.hallmark/salt`).
- **Source:** triage.
- **What happens:**
  - `sloplint --before` and any `theme.mjs` deal write `.hallmark/` in the folder they run from, which is the repository root.
  - sloplint writes its own `.hallmark/.gitignore`, but that file only covers its snapshot files, and it is created only by `--before`. So `log.json`, `salt` and the inner `.gitignore` show up as untracked files, one `git add .` away from a commit and the zip.
- **Fix:** add `.hallmark/` to the root `.gitignore`.

#### 14. The design contract and the trace still describe the old page

- **Location:** `EXPERIENCE.md:29` (`/` shows "One sentence on what Toppsvar is; 'Logg inn' and 'Opprett konto'"); `tests/TRACE.md` (the landing line cites UX-DR28 for the new page, and the new `landing.spec.ts` line has no AC numbers although `epics.md` promises "numbered the same in `tests/TRACE.md`"); `visual-foundation.spec.ts:65` (still titled "UX-DR28"); `prompting/` (no entry for epic 9).
- **Source:** Blind Hunter and Acceptance Auditor. The `prompting/` gap was found in triage.
- **What happens:**
  - CLAUDE.md says that `DESIGN.md` and `EXPERIENCE.md` "win over everything". The spec warns that it supersedes UX-DR28, but leaves `EXPERIENCE.md` as it was, so the contract now describes a page that no longer exists.
  - A grader who follows Story 9.1 from `epics.md` to `TRACE.md` finds no AC numbers.
  - The newest prompt archive file is from 2026-11-23.
- **Fix:**
  - Add a dated amendment to the `/` row in `EXPERIENCE.md`, and mark UX-DR28 as superseded for `/` by Story 9.1, as `epics.md` already does.
  - Label the TRACE line by AC (AC1 to AC7 as tests, AC8 as the spec's sloplint and impeccable sections).
  - Add `prompting/fase-4-implementering/2026-11-29-epic-9.md`.

#### 15. The recorded e2e run is not a clean run on the committed config

- **Location:** spec, "Auto Run Result".
- **Source:** Blind Hunter.
- **What happens:**
  - The suite ran on ports 3200/3201 with a config change that was never committed, and 116 of 117 tests passed.
  - The one failure (`invite-links.spec.ts:75`, which hard-codes `http://localhost:3100`) was made to pass by editing the pattern for that run only.
  - The code is probably fine, but the evidence does not cover the committed state.
- **Fix:** before the PR, run the whole suite on the default ports, when no other worktree holds them. Record the result in the PR description. CI on the PR is the other place this shows.

#### 16. A stale session cookie keeps "Gå til mine spill" on `/` until the next login (defer)

- **Location:** `src/app/page.tsx:21-23`; `src/proxy.ts:11-12`; `src/server/auth/index.ts:181-190` (`requireHost` redirects but cannot delete the cookie from a server component).
- **Source:** the orchestrator's focus, plus Blind Hunter and Verification Gap (no test with a stale cookie, and no test that `/` reads no DB when a cookie is present).
- **What happens:**
  - The code comment says "a stale cookie still reaches /spill, which sends it on to log in". That is true.
  - But the proxy renews the cookie's `maxAge` on every GET, `/` and `/logg-inn` included. `requireHost` never clears it, so an expired or unknown cookie never lapses on its own.
  - A Host whose session ran out after 14 idle days, or someone else on a shared device, keeps seeing "Gå til mine spill" and no "Opprett konto" on `/` until they log in or log out.
  - The way out is two clicks long (`/spill` → `/logg-inn` → "Opprett konto"). No access or data is exposed. The 404 page has behaved this way since Story 1.3.
- **Why deferred:** acceptable for Stage 1, and the pattern is older than this story. The spec's "No DB read on `/`" rules out the full fix, a session lookup on `/`. The small fix is to clear the cookie when `requireHost` finds `missing` or `expired`. That needs a Route Handler or a server action, because a server component cannot set cookies. Then add an e2e test with a forged cookie that expects "Gå til mine spill" on `/` and `/logg-inn` after one click.

#### 17. CLAUDE.md's Status still ends at epic 8 (defer)

- **Location:** `CLAUDE.md`, «Status».
- **Source:** Blind Hunter.
- **What happens:** the Status list says "Epic 1–7 og story 8.1 merget" and does not mention epic 9.
- **Why deferred:** the fix edits an agent-context file. Update it in the same commit as the merge of the epic PR, as earlier epics did.

#### 18. Hallmark's `VENDORED.md` leaves out that `theme.mjs` writes files (folded into 13)

- **Location:** `.claude/skills/hallmark/VENDORED.md` ("`theme.mjs` … Uten nettverk, unntatt `photos --save`").
- **Source:** triage.
- **What happens:** the note is right about the network, but does not say that every deal writes `.hallmark/log.json` and `.hallmark/salt`. Finding 13 covers the effect. One clause in `VENDORED.md` would make the note complete.

#### 19. Hallmark and Stageshow can load by themselves on unrelated UI work (defer)

- **Location:** `.claude/skills/hallmark/SKILL.md` (frontmatter `description`: "Use when the user asks to build or design something new …"); `.claude/skills/stageshow/SKILL.md` ("Use whenever someone wants a fake or mocked UI, a product demo …").
- **Source:** triage, from the orchestrator's focus.
- **What happens:**
  - Neither skill runs code by itself. But Claude Code picks skills by their description, and Hallmark's description matches any new screen.
  - In a group member's session, building a new Host page could pull in Hallmark's marketing rules. CLAUDE.md restricts Hallmark and Stageshow to `/`, and the app screens stay in Operate mode.
  - CLAUDE.md is loaded first and says so, which limits the risk.
- **Why deferred:** the fix is either `disable-model-invocation: true` in both frontmatters, which is a local change to files `VENDORED.md` lists as unchanged, so it should be noted there, or a firmer line in CLAUDE.md. Both are agent-context edits. Recommended before the next epic with new UI.

## Rejected

1. **The AC4 test only checks `data-still`** (Blind Hunter). False. In `stage.tsx`, one variable, `still`, sets `data-still` (`:727`), swaps the state to the poster (`:182` and `:531`), and stops the script (`:528`). The attribute cannot be set while the script keeps running. The AC3 test already checks the poster's text and that no animation runs.
2. **Without JavaScript the scene is inconsistent, and nothing tests it** (Edge Case Hunter, Acceptance Auditor, Verification Gap, which filed it as `defer`). Real: the server renders `INITIAL`, and only `.fd-links` and `.fd-done` wait for `data-js`, so a no-JS visitor sees an empty Question next to a link list and a confirmation. But the demo is `aria-hidden` decoration, every other page of the app needs JavaScript, and the fix is to render the poster on the server, plus a no-JS test context. That is more than a correction for a case almost nobody meets. The dead button in the same state is finding 8.
3. **The compact Review and board stills may clip their last row** (Edge Case Hunter). Not settled: it was computed from estimated line wraps, and the 375 px screenshot ends above both stills. If it were true, it would only be low. Settle it by eye at 375 px when the screenshots are next taken.
4. **No meta description or Open Graph tags on `/`** (Blind Hunter). Neither the PRD nor the spec asks for them, and they would be a new feature, not a defect in this diff.
5. **The process evidence (wiki note, Status) is missing** (Blind Hunter). The parts that are not agent-context edits are covered by finding 14 (`prompting/`) and finding 17 (Status). A wiki note is not required for a story; `index.md` links epics, and epic 9 can be added at merge.

## Verdict

**Approve after the medium patch and the AC5 test patches.** No high findings.

- **Correct and well guarded:**
  - the signed-in fix: a cookie-only check, with no DB read and no access decision, rendered per request, and with every Host route still behind `requireHost`;
  - the kit, copied verbatim with licence, headers and credit;
  - an ESLint override confined to the kit;
  - a client bundle of about 20 kB of gzipped JavaScript, only on `/`, which stops off screen and under reduced motion;
  - decorative stages, hidden from screen readers and with nothing focusable inside;
  - no invented facts and nothing that names the TV show;
  - vendored skills with no hooks, no automatic downloads and no secrets, with licences present;
  - a zip that grows by 1 MB.
- **Should be patched before the PR:**
  - **1**, a content-overflow check in the width test;
  - **2**, axe signed in at 1280 px, and `main button` in the 44 px check;
  - **3**, axe on the poster;
  - **4**, `seriousViolations` on `/`;
  - **5**, the count before the loop;
  - **6**, "kan slå sammen";
  - **7**, the demo Notice only when signed out;
  - **8**, the pause button hidden until the client knows;
  - **13**, `.hallmark/` in `.gitignore`;
  - **15**, a clean e2e run on the default ports.
- **Decisions for the group:** 9 (record the illustration exception, and use the two existing tokens), 10 (the desktop loop seam) and 11 (the mobile poster). Each can be settled in a line in the PR description.
- **Smaller items:**
  - 12 is a data edit, and 14 and 18 are documentation fixes;
  - 16, 17 and 19 are deferred.
