---
title: 'Story 9.1: Launch-style landing page'
type: 'feature'
created: '2026-11-29'
status: 'review'
baseline_revision: '341bfd5'
review_loop_iteration: 0
followup_review_recommended: true
context:
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/DESIGN.md'
  - '{project-root}/.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/EXPERIENCE.md'
warnings:
  - 'Supersedes the one-sentence landing page of Story 1.2 (UX-DR28 and the `/` row of EXPERIENCE.md). EXPERIENCE.md itself is not amended in this change.'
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

**AC3 (NFR-6 · e2e)** **Given** `prefers-reduced-motion: reduce` **When** `/` loads **Then** every stage is a still (`data-still`), the demo poster shows the whole story ("Kopiert", "Svarene dine er lagret."), no animation runs inside a stage, and the pause button is not shown.

**AC4 (WCAG 2.2.2 · e2e)** **Given** the moving demo **When** the visitor presses "Stopp animasjonen" **Then** it becomes the still poster, and "Spill av animasjonen" starts it again.

**AC5 (NFR-6 · e2e)** axe finds no serious or critical violations on `/` at 1280 px and at 375 px, signed out and signed in; every interactive element shows the focus ring; every control in `main` is at least 44 px high; no visible text is computed below 14 px (UX-DR1).

**AC6 (responsive · e2e)** No horizontal scroll at 320, 375, 1440 and 1920 px.

**AC7 (decoration · e2e)** The three stages are `aria-hidden="true"` and hold no link, button or input; the page never contains "Family Feud".

**AC8 (process)** `sloplint` and an impeccable critique and audit have been run on the page files, with the results below.

</intent-contract>

## Code Map

- `src/app/page.tsx` -- the landing page. Server component: `await connection()`, `auth.hasSessionCookie()`, the demo Notice, five sections and the footer. One `mainAction` link ("Opprett konto" or "Gå til mine spill") used in the hero and the close; the header holds "Logg inn" or "Gå til mine spill".
- `src/components/landing/FlowDemo.tsx` -- the hero demo (client). A Stageshow `Stage` at 680×440, with a 358×580 compact design below 560 px. Scene: the Host's Game page ("Hyttetur", a Question typed, "Lagret", "Lag felles lenke", the once-shown link with "Kopier" → "Kopiert") and a kit `Phone` with the answer form (the anonymity line, "Svar 1", "Send inn svar", "Svarene dine er lagret."). About 13 s a loop. The pause button wraps the stage in `StillContext`, which shows the poster.
- `src/components/landing/Stills.tsx` -- two Stageshow stills without a script: Review (two Groups selected, "Slå sammen 2 grupper") and the TV top list in the stage tokens, with a compact design that shows the list alone.
- `src/components/landing/landing.css` -- the faux UI's styles, unlayered so they beat the kit's guards, every value a token; carries the Hallmark stamp and waivers.
- `src/components/stageshow/` -- sixteen kit files from the vendored skill (stage, act, clock, cursor, cursors, keys, looks, measure, reduced-motion, util, ease, phone and their CSS), unchanged apart from Prettier, one moved eslint comment and the MIT header; `LICENSE` beside them.
- `eslint.config.mjs` -- six rules off for `src/components/stageshow/**` only (the kit's latest-value refs, dev warnings and loose types).
- `tests/e2e/landing.spec.ts` -- new: AC1 to AC7. `tests/e2e/visual-foundation.spec.ts`, `tests/e2e/demo.spec.ts`, `tests/e2e/fixtures.ts` (`HEADLINE`) -- updated to the new headline and header. `tests/TRACE.md` -- updated.

## Design

**Mode and world.** The landing page is impeccable's *Persuade* mode; everything behind it stays *Operate* (CLAUDE.md, «Design»). The world is the product's own, set larger: paper ground, berry for the one action, Bricolage Grotesque for the headline (up to 68 px) and the section heads, and one dark band in the stage tokens for the TV, which is the product's one loud surface (DESIGN.md, Brand & Style). No new colour, font or radius.

**Structure** (Hallmark shape *narrative workflow*; Taste "one idea per screen"):

1. Header: the wordmark and one action.
2. Hero: "Festspillet med spørsmål om gjengen" (h1, names the category and the buyer, Taste copy rule 1), one sentence with the one hard fact ("Opptil 50 svarer anonymt på mobilen, og dere spiller topplista på TV-en."), one action. Right: the Stageshow demo, cropped as a device pair (the Host's page bled off the section's bottom border, the phone straddling its right edge). Headline, sentence and action are inside 1280×800.
3. "Svarene er anonyme, også for verten": a type moment, the answer form's own line set large, and a plain sentence saying the Host still reads the Answers and they may go to an external AI service (the form's full notice, so the claim is not stronger than the product).
4. "KI-en samler like svar, du har siste ord": the Review still.
5. "Topplista spilles på TV-en": the TV still on the stage band.
6. "Bare verten trenger konto": the close, with the main action again.
7. Footer: the course, a link to the source, the Stageshow credit.

About 190 visible words outside the demos.

**Stageshow.** The demo follows the kit's rules: one hero object and one satellite (the phone, from the kit's `Phone`, never drawn by hand), real words only on the story (the Question, the link, the Answer), filler bars elsewhere, a `poster` that tells the whole story for reduced motion and the paused state, and a reset with a cause (the phone steps back before the loop restarts). The compact design brings the phone up over the Host's page instead of shrinking both. The faux UI repeats the app's own components (StatusBadge, TextField, OnceLinkList, GroupCard, AnswerChip, SelectionBar, BoardTile, TeamScore) at their real sizes; the stage scales them down.

**Simplifications, not inventions:** the real "Lag felles lenke" in *draft* first asks "Åpne innsamlingen?"; the demo skips the dialog. The link is drawn in the real `/svar/<gameId>#<token>` form with made-up values.

## Tasks & Acceptance

- [x] Vendor Stageshow and Hallmark, update Impeccable, check Taste, update CLAUDE.md (commits `0276298`, `80d4fe1`, `7b312f9`, `d460062`).
- [x] Copy the kit files the page uses, with the licence (commit `cead4d1`).
- [x] Landing page, the signed-in fix and the tests (commit `bfc8971`), and the demo fixes from the impeccable pass (commit `ce709ad`).
- [x] sloplint and the impeccable pass, results below.
- [x] Screenshots at 375 and 1440 px in `docs-assets/skjermbilder/forside-375.png` and `forside-1440.png`, linked from README. The app has no dark mode for light surfaces (DESIGN.md, Colors), so there is no dark capture.

## Verification

- `npx prettier --check .`, `npm run lint`, `npm run typecheck`, `npm run test` (49 files, 844 passed, 1 skipped).
- `npm run test:e2e`, the whole suite; result in the Auto Run Result below.
- Manual: screenshots at 320, 375 and 1440 px, with and without reduced motion, checked by eye for crop, overflow and the loop.

## sloplint (Hallmark)

Command: `node .claude/skills/hallmark/scripts/sloplint.mjs src/app/page.tsx src/components/landing --scope page` (static tier; `--render` needs `puppeteer-core` and Chrome, which are not project dependencies, so it was not run).

First run: 3 FAIL, 12 REFLEX, 2 WARN. Fixed: twelve spacings off the 4 px scale; the hidden states of the link list and the confirmation (gate 62) now wait for a `data-js` attribute the component sets after mount, so with scripting off the whole scene shows; the selected Group card no longer changes its padding.

Final run: 1 FAIL, 0 WARN, 2 WAIVED, 2 DISMISSED.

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

**Audit (0 to 4):** accessibility 4 (axe clean at two widths and both session states, focus ring on every stop, 44 px targets, headings in order, reduced motion and a pause control), performance 3 (no images or web fonts beyond the existing Bricolage; the kit adds about 130 kB of source as client JavaScript to `/`, and the stage stops off screen and in hidden tabs), theming 4 (tokens only), responsive 4 (compact designs for both moving stages, no horizontal scroll from 320 to 1920 px), implementation integrity 4 (no dead controls, no invented facts). **19/20.**

## Spec Change Log

## Auto Run Result

On the code of commit `ce709ad`, 2026-11-29:

- `npx prettier --check .`: clean. `npm run lint`: no issues. `npm run typecheck`: clean.
- `npm run test`: 49 files, 844 passed, 1 skipped.
- `npm run test:e2e` (run on ports 3200/3201 instead of 3100/3101, because another worktree used those; the port change was never committed): 117 tests, 116 passed. The one failure, `invite-links.spec.ts:75`, matches the link against a hard-coded `http://localhost:3100`, so it can only fail on another port; with that pattern also moved to 3200 for the check, the spec passed (11 passed with the smoke project). All nine tests in `landing.spec.ts` passed.
