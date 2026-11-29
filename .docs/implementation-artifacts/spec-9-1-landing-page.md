---
title: 'Story 9.1: Launch-style landing page'
type: 'feature'
created: '2026-11-29'
status: 'review'
baseline_revision: '341bfd5'
review_loop_iteration: 1
followup_review_recommended: true
context:
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/DESIGN.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/EXPERIENCE.md'
warnings:
  - 'Supersedes the one-sentence landing page of Story 1.2 (UX-DR28 and the `/` row of EXPERIENCE.md). The `/` row of EXPERIENCE.md and the UX-DR28 line in epics.md carry a dated amendment since the review fixes.'
  - 'Open for the group: impeccable S6, "Festspillet" can read as an arts festival in bokmål ("Selskapsspill" is the alternative). The headline is left as it is until the group decides.'
deferred: []
---

<intent-contract>

## Intent

**Problem:** Two things, both from the group on 2026-11-29. First, the landing page at `/` was one heading, one sentence and two links (Story 1.2). The group wanted a real launch-style landing page built with four design skills: Stageshow (faux product UI and short cursor demos), Impeccable (critique, audit, polish), Taste (art direction) and Hallmark (anti-AI rules and the `sloplint` linter). Second, a bug on the pilot: «at https://toppsvar.vercel.app/ er en login side selv om jeg er logget in er rart». `src/app/page.tsx` always showed "Logg inn" and "Opprett konto", even with a valid session.

**Approach:** Vendor Stageshow and Hallmark into `.claude/skills/` (Impeccable updated to upstream, Taste checked; see each `VENDORED.md`). Rebuild `/` as a Persuade surface in the app's own tokens: a hero with a Stageshow cursor demo of Toppsvar's own flow, then one section per idea (anonymity, Grouping and Review, the TV), a close and a footer. Copy only the Stageshow kit files the page uses into `src/components/stageshow/`. Read the session cookie with the existing `auth.hasSessionCookie()` and show "Gå til mine spill" when it is there.

## Story

As a visitor (a possible Host),
I want a landing page that shows what Toppsvar does and how an evening with it goes,
So that I understand it within seconds and know where to start; and as a signed-in Host, I want the page to take me to my Games instead of asking me to log in.

## Boundaries & Constraints

**Always:**
- Product truth from `README.md`, `PRD.md` and the design contract. No invented features, numbers, testimonials, logos or customers. The one number, "Opptil 50", is the 50 Answer sets per Game (`ANSWER_SETS_MAX`, Story 8.7). The anonymity line is the answer form's own text.
- PRD §6.3: nothing names or imitates the TV show. The TV still is the app's own single-column top list in the stage tokens.
- Colours and type are DESIGN.md tokens only (Tailwind theme and `var(--color-*)`). Bricolage Grotesque from npm; no Google Fonts, CDN or external image; builds and tests run offline.
- WCAG 2.1 AA (NFR-6): contrast, keyboard, visible focus, one `<h1>` and `<h2>`s in order, 44 px targets, `prefers-reduced-motion` turns every stage into a still poster, the demo can be stopped (WCAG 2.2.2), the demos are `aria-hidden` with no focusable element inside and the text beside them says the same. 320 to 1920 px without horizontal scroll.
- The demo-mode Notice (`env.DEMO_MODE`) and `await connection()` stay.
- Bokmål, "du" form, no exclamation marks.

**Never:**
- No new runtime dependency (`lucide-react`, which the kit's `Icon` needs, is not added; the copied files do not use it).
- No DB read on `/`: the smoke test asserts that `/` renders before the DB is opened, and the 404 page uses the same cookie-only check.
- No change to the app screens behind login, the answer form or the TV view: they stay in impeccable's Operate mode.

## Acceptance Criteria

**AC1 (Story 9.1 · e2e)** **Given** a visitor without a session **When** they open `/` **Then** they see the headline "Festspillet med spørsmål om gjengen", the four section headings, "Logg inn" in the header (to `/logg-inn`) and "Opprett konto" in the hero and the close (to `/registrer`), and no "Gå til mine spill".

**AC2 (bug fix · e2e)** **Given** a signed-in Host **When** they open `/` **Then** the header, the hero and the close show "Gå til mine spill" (to `/spill`), and neither "Logg inn" nor "Opprett konto" is on the page.

**AC3 (NFR-6 · e2e)** **Given** `prefers-reduced-motion: reduce` **When** `/` loads **Then** every stage is a still (`data-still`), the demo poster shows the whole story ("Kopiert", "Svarene dine er lagret."), also at 375 px where "Kopiert" sits above the phone, no animation runs inside a stage, and the pause button is not shown.

**AC4 (WCAG 2.2.2 · e2e)** **Given** the moving demo **When** the visitor presses "Stopp animasjonen" **Then** it becomes the still poster, and "Spill av animasjonen" starts it again. Left to run, the demo starts every pass from an empty draft.

**AC5 (NFR-6 · e2e)** axe finds no serious or critical violations on `/` at 1280 px and at 375 px, signed out and signed in; every interactive element shows the focus ring; every control in `main` is at least 44 px high; no visible text is computed below 14 px (UX-DR1).

**AC6 (responsive · e2e)** No horizontal scroll at 320, 375, 1440 and 1920 px, and no visible element outside the stages reaches past the right edge.

**AC7 (decoration · e2e)** The three stages are `aria-hidden="true"` and hold no link, button or input; the page never contains "Family Feud".

**AC8 (process)** `sloplint` and an impeccable critique and audit have been run on the page files, with the results below.

</intent-contract>

## Code Map

- `src/app/page.tsx` -- the landing page. Server component: `await connection()`, `auth.hasSessionCookie()` (a `shortcut:` comment names its limit), the demo Notice for a visitor who is not signed in, five sections, the footer and a meta description. One `mainAction` link ("Opprett konto" or "Gå til mine spill") used in the hero and the close; the header holds "Logg inn" or "Gå til mine spill". A `<noscript>` style shows the stages without scripting.
- `src/components/landing/FlowDemo.tsx` -- the hero demo (client). A Stageshow `Stage` at 680×440, with a 358×620 compact design below 560 px. Scene: the Host's Game page ("Hyttetur", a Question typed, "Lagret", "Lag felles lenke", which turns secondary once the link exists, the once-shown link with "Kopier" → "Kopiert") and a kit `Phone` with the answer form (the anonymity line, "Svar 1", "Send inn svar", "Svarene dine er lagret."). The phone comes up once the link is copied; in compact it stops under the link panel and its form scrolls to the answer field. About 13 s a loop, ending with a fade out, a snap back to the start and a fade in. The pause button (a pill with a glyph) wraps the stage in `StillContext`, which shows the poster.
- `src/components/landing/StageBox.tsx` -- the `aria-hidden` box around each stage; sets `data-js` after mount, so the stage shows only once it has measured itself.
- `src/components/landing/Stills.tsx` -- two Stageshow stills without a script: Review (Kortstokk and Kortspill selected, "Slå sammen 2 grupper") and the TV top list in the stage tokens with the merged Group at rank 2, with a compact design that shows the list alone.
- `src/components/landing/landing.css` -- the faux UI's styles, unlayered so they beat the kit's guards; colours, radii and fonts are tokens. Reserves each stage's box until it has measured itself, and hides the pause button before the script runs and under reduced motion. Carries the Hallmark stamp and waivers.
- `src/components/stageshow/` -- sixteen kit files from the vendored skill (stage, act, clock, cursor, cursors, keys, looks, measure, reduced-motion, util, ease, phone and their CSS), unchanged apart from Prettier, one moved eslint comment, the MIT header, and `cursor.tsx`/`cursors.tsx` trimmed to the three cursor glyphs the demo shows; `LICENSE` beside them.
- `src/app/layout.tsx`, `src/app/globals.css` -- Bricolage's Latin file also loads through `next/font/local` with preload, ahead of the fontsource faces in `--font-display`.
- `eslint.config.mjs` -- six rules off for `src/components/stageshow/**` only (the kit's latest-value refs, dev warnings and loose types).
- `tests/e2e/landing.spec.ts` -- new: AC1 to AC7. `tests/e2e/visual-foundation.spec.ts`, `tests/e2e/demo.spec.ts`, `tests/e2e/fixtures.ts` (`HEADLINE`) -- updated to the new headline and header. `tests/TRACE.md` -- updated, the landing line numbered AC1 to AC8.

## Design

**Mode and world.** The landing page is impeccable's *Persuade* mode; everything behind it stays *Operate* (CLAUDE.md, «Design»). The world is the product's own, set larger: paper ground, berry for the one action, Bricolage Grotesque for the headline (up to 68 px) and the section heads, and one dark band in the stage tokens for the TV, which is the product's one loud surface (DESIGN.md, Brand & Style). No new colour, font or radius.

**Structure** (Hallmark shape *narrative workflow*; Taste "one idea per screen"):

1. Header: the wordmark and one action.
2. Hero: "Festspillet med spørsmål om gjengen" (h1, names the category and the buyer, Taste copy rule 1), one sentence with the one hard fact ("Opptil 50 svarer anonymt på mobilen, og dere spiller topplista på TV-en."), one action. Right: the Stageshow demo, cropped as a device pair (the Host's page bled off the section's bottom border, the phone straddling its right edge). Headline, sentence and action are inside 1280×800.
3. "Ingen kan se hvem som skrev hvilket svar, heller ikke verten.": the answer form's own line is the heading, set large inside the form's notice shape, then a plain sentence saying the Host still reads the Answers and they may go to an external AI service (the form's full notice, so the claim is not stronger than the product). A shorter band than the others.
4. "KI-en samler like svar, du har siste ord": the Review still on the left, the text on the right.
5. "Topplista spilles på TV-en": the TV still on the stage band.
6. "Bare verten trenger konto": the close on a `primary-soft` band with a larger heading, with the main action again.
7. Footer: the course and a link to the source. Stageshow's MIT notice ships with the copied files.

About 190 visible words outside the demos.

**Stageshow.** The demo follows the kit's rules: one hero object and one satellite (the phone, from the kit's `Phone`, never drawn by hand), real words only on the story (the Question, the link, the Answer), filler bars elsewhere, a `poster` that tells the whole story for reduced motion and the paused state, and a loop that ends where it began (the scene fades out, snaps back to the start and fades in, with the pointer at rest). The compact design brings the phone up under the link panel and scrolls its form to the answer field instead of shrinking both. The faux UI repeats the app's own components (StatusBadge, TextField, OnceLinkList, GroupCard, AnswerChip, SelectionBar, BoardTile, TeamScore) at their real sizes; the stage scales them down.

**Illustration sizes (exception to the type scale and UX-DR1).** The faux UI draws the app's components at their real pixel sizes (14 to 40 px) and the stage scales the design down like a screenshot, so on a phone its text is 8 to 12 px on screen. That is a recorded exception: the stages are `aria-hidden` decoration and the text beside them says the same. Colours, radii and fonts are tokens; font sizes and spacings inside a stage are not forced onto the type tokens. `textBelow14px` reads computed sizes before the transform.

**Simplifications, not inventions:** the real "Lag felles lenke" in *draft* first asks "Åpne innsamlingen?"; the demo skips the dialog. The link is drawn in the real `/svar/<gameId>#<token>` form with made-up values.

## Tasks & Acceptance

- [x] Vendor Stageshow and Hallmark, update Impeccable, check Taste, update CLAUDE.md (commits `0276298`, `80d4fe1`, `7b312f9`, `d460062`).
- [x] Copy the kit files the page uses, with the licence (commit `cead4d1`).
- [x] Landing page, the signed-in fix and the tests (commit `bfc8971`), and the demo fixes from the impeccable pass (commit `ce709ad`).
- [x] sloplint and the impeccable pass, results below.
- [x] Review fixes from the three reviews (see "Review fixes").
- [x] Screenshots at 375 and 1440 px in `docs-assets/skjermbilder/forside-375.png` and `forside-1440.png`, linked from README. The app has no dark mode for light surfaces (DESIGN.md, Colors), so there is no dark capture.

## Verification

- `npx prettier --check .`, `npm run lint`, `npm run typecheck`, `npm run test` (49 files, 844 passed, 1 skipped).
- `npm run test:e2e`, the whole suite; result in the Auto Run Result below.
- Manual: screenshots at 320, 375 and 1440 px, with and without reduced motion, checked by eye for crop, overflow and the loop.

## sloplint (Hallmark)

Command: `node .claude/skills/hallmark/scripts/sloplint.mjs src/app/page.tsx src/components/landing --scope page` (static tier; `--render` needs `puppeteer-core` and Chrome, which are not project dependencies, so it was not run).

First run: 3 FAIL, 12 REFLEX, 2 WARN. Fixed: twelve spacings off the 4 px scale; the hidden states of the link list and the confirmation (gate 62) now wait for a `data-js` attribute the component sets after mount, so with scripting off the whole scene shows; the selected Group card no longer changes its padding.

Final run: 1 FAIL, 0 WARN, 2 WAIVED, 2 DISMISSED. After the review fixes: 1 FAIL, 0 WARN, 1 WAIVED, 2 DISMISSED; the same report before and after Hallmark's unused parts were removed.

- **FAIL 26a, "no :focus-visible styling anywhere": a false positive.** The focus ring is global, in `src/app/globals.css` (`@layer base :focus-visible`, 3 px `focus-ring`), and the e2e test checks it on every tab stop of `/`. sloplint does not see a rule outside the files it is given.
- **WAIVED 26b** (no `:active`/`:disabled`): every landing link carries Tailwind's `active:translate-y-px` in a shared className constant, which sloplint does not read; the pause button is never disabled.
- **DISMISSED F4** (several filled button recipes): the faux UI repeats the app's own primary and secondary buttons inside decorative stages; the page itself has one primary recipe.
- **DISMISSED F24** (hairline under a soft shadow): the Host page card is paper on paper, so the hairline is its edge and the fall lifts it.
- Not adopted on purpose: Floor rule 4 (`overflow-x: clip` on `html` and `body`) would change every page of the app; the landing page clips on its own root instead, and the e2e test checks for horizontal scroll at four widths. The `globals.css` findings (no stamp, pure `#fff` tokens) are app-wide DESIGN.md tokens and out of scope.

## Impeccable critique and audit

Run in this context against the rubric (`reference/critique-rubric.md`, `reference/audit.md`), with screenshots at 320, 375 and 1440 px; the launcher is not vendored, so there is no saved report.

**Critique, Nielsen heuristics (0 to 4):** visibility of system status 3 (the demo shows "Lagret", "Kopiert" and the confirmation as the app does; the page has little state of its own), match with the real world 4 (the product's own words: Spørsmål, felles lenke, Svar, brettet), user control 4 (one action per screen, the demo can be stopped), consistency 4 (the app's tokens and components), error prevention n/a, recognition over recall 4, flexibility 3 (one path in: register or log in), aesthetic and minimalist design 3, error recovery n/a, help 3 (the sections answer what, how and who needs an account). **29/32 over the eight that apply.**

Found and fixed in the pass:
1. The phone showed the Question before the Host had shared the link. It now shows a filler bar until the link exists.
2. The receded Host page and phone (opacity 45 to 55 %) failed axe's contrast check even though they are `aria-hidden`. The recede is gone; the phone comes forward by position instead.
3. The demo and the TV still left voids: the demo floated with air under it, and the board sat narrow inside a wide frame. The demo now bleeds off the hero's bottom border, and the board fills its frame (`fill`) with six rows.
4. Button colours transitioned, so the focus ring was read mid-transition in a different colour. The transition is gone.

Left as is: the demo is small on a phone (the compact design is a closer crop, not a second story); a visitor who wants to see the real screens can open the README screenshots.

**Audit (0 to 4):** accessibility 4 (axe clean at two widths and both session states, focus ring on every stop, 44 px targets, headings in order, reduced motion and a pause control), performance 3 (no images or web fonts beyond the existing Bricolage; the demo, the stills and the copied kit were 51 kB minified (20 kB gzip) of client JavaScript plus 33 kB of CSS (7.5 kB gzip), measured with esbuild, and are 39 kB (15 kB gzip) after the cursor trim; the stage stops off screen and in hidden tabs. The first pass of this audit said "about 130 kB", which was the size of the source files, not what a visitor downloads), theming 4 (tokens only), responsive 4 (compact designs for both moving stages, no horizontal scroll from 320 to 1920 px), implementation integrity 4 (no dead controls, no invented facts). **19/20.**

## Review fixes

Three reviews ran on the branch: `reviews/story-9-1-bmad-code-review.md`, `reviews/story-9-1-ponytail-review.md` and `reviews/story-9-1-impeccable-audit.md` (committed in `20b5636`). Each finding was checked against the code before it was fixed. Commits: `cb596ab` (demo, stills, first paint), `d1f9ced` (font preload, visual-foundation tests), `0ca4b5e` (page and landing tests), `3af57fe` (cursor trim), `10084fa` (vendored skills, `.gitignore`), and the commit that adds this section (docs and screenshots).

| Finding | Outcome | Commit |
|---|---|---|
| impeccable M1, bmad 10: the demo loop does not reset | Done. The script ends with a fade out, `snap` to `INITIAL` and a fade in, the pointer back at rest; the wide phone follows `s.phone` and comes up when the link is copied. No `checkSeam` warning in `next dev` over two loops. New e2e test waits for the second pass. | `cb596ab`, `0ca4b5e` |
| impeccable S1, bmad 8, ponytail 2: first paint jumps; pause button flashes | Done. Each stage's box is reserved in CSS (aspect ratio per layout) and hidden until it has measured itself (`data-js`); `<noscript>` shows it without scripting. The pause button is hidden until the script runs and `display: none` under reduced motion. Bricolage's Latin file is preloaded through `next/font/local`. CLS below. | `cb596ab`, `d1f9ced`, `0ca4b5e` |
| bmad 1: the width test cannot fail | Done. It also checks that no visible element outside the stages reaches past `clientWidth`. | `0ca4b5e` |
| bmad 2, 3, 4, ponytail 3: AC5 not tested as written | Done. Signed in: focus ring, 44 px and axe at 1280 and 375 px; axe on the reduced-motion poster; `seriousViolations` replaces raw `AxeBuilder` on `/`; the 44 px selector is `main a, main button`. AC5 as written is now proved, so the spec and epics text stand. | `d1f9ced`, `0ca4b5e` |
| bmad 5: the register-link loop passes with no link | Done, by moving the `href` check to `landing.spec.ts` next to its `toHaveCount(2)` (and ponytail 8 removed the duplicate in `visual-foundation.spec.ts`). | `d1f9ced`, `0ca4b5e` |
| bmad 6: the AI merge stated as unconditional | Done: "En språkmodell kan slå sammen …". | `0ca4b5e` |
| bmad 7: the demo Notice shows to a signed-in Host | Done: `env.DEMO_MODE && !signedIn`. | `0ca4b5e` |
| bmad 9, impeccable S7: tokens | Done for the radius (`--radius-sm`) and the mono stack (`var(--font-mono)`). The illustration sizes are a recorded exception (Design). The extra focus rule impeccable proposed only to silence sloplint's false positive 26a is rejected: it would copy the global rule in `globals.css`, which the e2e test already checks on every tab stop. | `cb596ab` |
| bmad 11, impeccable S5: the phone covers "Kopiert" in compact; the compact TV crops a row | Done. Compact stage 358×620; the phone stops under the link panel and its form scrolls to the answer field under a solid status bar; e2e checks the geometry at 375 px. Compact TV 358×440 shows all six rows. | `cb596ab`, `0ca4b5e` |
| bmad 12, impeccable S4: the two stills tell different stories | Done. Review merges Kortstokk (2) and Kortspill (1); the TV shows Ullsokker 4 and Kortstokk 3. | `cb596ab` |
| bmad 13, 18: `.hallmark/` not ignored; `theme.mjs` writes files | Done: `.hallmark/` in `.gitignore`; `theme.mjs` is removed (ponytail 1), and `VENDORED.md` says so. | `10084fa` |
| bmad 14: EXPERIENCE.md and TRACE describe the old page | Done: dated amendment on the `/` row of EXPERIENCE.md and the UX-DR28 line of epics.md; the TRACE line numbered AC1 to AC8. The prompt-archive entry for epic 9 is left for the PR text. | this commit |
| bmad 15: the e2e run is not on the committed ports | Open. Another worktree held 3100/3101 again, so the suite ran on 3200/3201 with the port change reverted before every commit. CI on the PR runs the committed config. | -- |
| bmad 16, 17, 19 | Deferred, as the review routes them. 16 now has a `shortcut:` comment (ponytail 7). 17 (CLAUDE.md status) and 19 (`disable-model-invocation` for Hallmark and Stageshow) are agent-context edits for the group. | `0ca4b5e` |
| impeccable S2: section 2 says one thing twice | Done. The form's line is the `h2`, in the notice shape; the separate heading is gone. | `0ca4b5e` |
| impeccable S3: weak close, one rhythm | Done, modestly: the close is a `primary-soft` band with a larger heading, section 2 is a shorter band, the Review still sits on the left. | `0ca4b5e` |
| impeccable S6: "Festspill" is ambiguous | Open, a group decision (see `warnings`). | -- |
| impeccable N1, N3, N6, N7 | Done: the pause control is a pill with a glyph; "Lag felles lenke" turns secondary once the link exists and the wide phone moved 16 px right; a meta description on `/`; the Stageshow footer line removed (MIT asks for the notice in the copies, which `src/components/stageshow/LICENSE` and every file header carry); the copy edits ("topplista", "slå sammen grupper", the TV shows the Question). | `cb596ab`, `0ca4b5e` |
| impeccable N2 | Partly: the pointer goes back to rest when the link is copied, and the phone comes in then, also in the wide design. No tap ring on "Send inn svar". | `cb596ab` |
| impeccable N4, N5, N8; favicon (N6) | N5 done for the Review still (aligned to the text column). N4 (the TV still's foot), N8 (demo text size on a phone) and the favicon are not done: not asked for in this pass. | `cb596ab` |
| ponytail 1, 6: unused vendored parts | Done. Hallmark without `themes/`, `theme.mjs`, `sloplint-render.mjs`, `fonts.md`, `imagery.md`, `comp.md` (sloplint output identical; about 1.1 MB to 490 kB); Stageshow without `examples/` and `kit/index.ts`. Both `VENDORED.md` updated. `kit/parts/BrandMark.tsx` stays: `parts/index.ts` and `stageshow.css` import it. | `10084fa` |
| ponytail 4: eight unused cursor glyphs | Done. 51.5 kB to 38.9 kB minified, 20.3 kB to 14.7 kB gzip; a `shortcut:` comment says how to restore them. | `3af57fe` |
| ponytail 5: "130 kB" | Done: measured figures in the audit above. | this commit |
| ponytail 7, 8 | Done: `shortcut:` comment on the cookie check; the duplicate landing assertions removed from `visual-foundation.spec.ts`. | `0ca4b5e`, `d1f9ced` |

**Layout shift on `/`** (production build, `next start`, Chromium, viewport height 800, a `layout-shift` observer for 2.5 s after load, three runs each, identical):

| Width | Before | After the stage box fix | After the font preload too |
|---|---:|---:|---:|
| 320 px | 0.162 | 0 | 0 |
| 375 px | 0.214 | 0 | 0 |
| 430 px | 0.271 | 0.036 | 0 |
| 560 px | 0.268 | 0 | 0 |
| 1440 px | 0 | 0 | 0 |

Before, the sources were the stage and the phone (the wide design painted first, then the compact one) and, at 430 px, the headline re-wrapping when Bricolage replaced the fallback.

## Spec Change Log

- 2026-11-29, review fixes: AC3, AC4 and AC6 sharpened to what the new tests check; Code Map, Design, the audit's performance figure and sloplint result updated; "Review fixes" added.

## Auto Run Result

On the code of commit `ce709ad`, 2026-11-29:

- `npx prettier --check .`: clean. `npm run lint`: no issues. `npm run typecheck`: clean.
- `npm run test`: 49 files, 844 passed, 1 skipped.
- `npm run test:e2e` (run on ports 3200/3201 instead of 3100/3101, because another worktree used those; the port change was never committed): 117 tests, 116 passed. The one failure, `invite-links.spec.ts:75`, matches the link against a hard-coded `http://localhost:3100`, so it can only fail on another port; with that pattern also moved to 3200 for the check, the spec passed (11 passed with the smoke project). All nine tests in `landing.spec.ts` passed.

After the review fixes, on the code of commit `10084fa`, 2026-11-29:

- `npx prettier --check .`: clean. `npm run lint`: no issues. `npm run typecheck`: clean.
- `npm run test`: 49 files, 844 passed, 1 skipped.
- `npm run test:e2e`, again on ports 3200/3201 with the port in `invite-links.spec.ts` moved for the run, all reverted before every commit: the first full run had 118 passed and 1 failed, `progress.spec.ts:144` (Story 8.7, the Game page this story does not touch), waiting 5 s for a link after an aborted POST under parallel load; it passed alone, and the second full run had 119 passed. All eleven tests in `landing.spec.ts` passed.
