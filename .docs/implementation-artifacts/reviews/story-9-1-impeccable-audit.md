# Story 9.1 impeccable audit (critique and audit)

Branch `epic-9-landingsside`, scope Story 9.1 (launch-style landing page at `/`), `git diff main...epic-9-landingsside`. Mode: **Persuade** for the page itself, and the page is judged against the Operate contract only for tokens, type and "same product" (CLAUDE.md, "Design"). Contract: `DESIGN.md` and `EXPERIENCE.md` in `.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/`. Copy was read against `design-taste-frontend/references/copy.md` and `copy-tells.md`, and the page against Hallmark's Floor (`.claude/skills/hallmark/SKILL.md`). Constraints from the brief: Norwegian copy without AI tone, no invented claims, nothing that imitates the TV show (PRD §6.3), WCAG 2.1 AA, reduced motion.

**Method.** `⚠️ DEGRADED: single-context (the critique and the audit ran in one agent, not as two isolated sub-agents; the impeccable launcher and its `detect` are not vendored, so there is no deterministic detector run).` The substitute for the detector is `sloplint` (static tier, reproduced below), axe, and measurements taken in a real browser. The app was built with `npm run build` and started with `npm run start` on port 3311, on an empty PGlite database, with the replay judge and no model key. Playwright (Chromium) captured `/` logged out at 320, 375, 768, 1024, 1100, 1280, 1440 and 1920 px, logged in (an invented Host registered at `/registrer`) at the five main widths, and with `prefers-reduced-motion: reduce` at 320, 375, 768, 1440 and 1920 px. It captured the hero demo as 16 frames at 1440 and at 375 px, plus a 30 s probe of the demo's state at 1440 px (to see the second loop), the paused poster, the page with JavaScript off (which is also the frame a phone paints before hydration), and the two other stages as stills. It ran axe on 10 states, a Tab walk, a target-size and effective-text-size sweep, a layout-shift observer with and without 4× CPU throttling, and a font-blocked comparison. Nothing in the repo was changed. The PNGs and the measurement JSON are kept outside the repo, in `/private/tmp/claude-501/-Users-sondrealfnes-Documents-Molde-G101-alfnes-sarjomaa/258230a0-8f31-4584-b053-8d512f592f5b/scratchpad/imp91/` (screenshots in `shots/`, data in `measure.json`, `a11y.json`, `loop2-log.json`). File names are cited below.

Files in scope: `src/app/page.tsx`, `src/components/landing/FlowDemo.tsx`, `src/components/landing/Stills.tsx`, `src/components/landing/landing.css`, and the use of `src/components/stageshow/` (`stage.tsx`, `act.ts`, `phone.tsx`). The vendored kit was read only where it explains a finding, and was not reviewed.

## Scores

### Audit (technical, 0 to 4 per dimension)

| Dimension | Score | Key finding |
|---|---|---|
| Accessibility | 4 | axe finds no violation in 10 states (five widths, with and without reduced motion). Every tab stop has the 3 px `ink` ring, every control is 44 px high, headings are one `h1` and four `h2`, the stages are `aria-hidden` and hold no control, and the pause control works. |
| Performance | 2 | Page weight is fine (+46 kB script, +31 kB CSS over `/logg-inn`, uncompressed), but the first paint on a phone is wrong and then jumps: layout shift 0.16 at 320 px, 0.21 at 375 px and 0.27 at 430 and 560 px, on a local production build (S1). |
| Theming | 3 | Every colour is a token and no hex appears in the page files. One literal font stack in `landing.css:185` breaks Hallmark Floor 1, and `sloplint` did not see it (S7). |
| Responsive | 3 | No horizontal scroll at eight widths. The compact designs cover the story with the phone (the link and "Kopiert" disappear behind it) and crop the sixth TV tile (S5). |
| Implementation integrity | 2 | The hero demo does not reset when its loop restarts, so from the second pass it shows a finished Game while a Question is typed again (M1). The review and TV stills tell two different stories (S4). |
| **Total** | **14/20** | Good. One must-fix, six should-fixes. The spec's own audit scored 19/20 on the first pass of the demo only. |

### Critique (Nielsen, Persuade mode)

Heuristics 5 (error prevention), 7 (flexibility), 9 (error recovery) and 10 (help) are `n/a`: the page has no input, no expert path and no error state, and it is a campaign surface (rubric, "Mode applicability"). The total is renormalised to 24.

| # | Heuristic | Score | Key issue |
|---|---|---|---|
| 1 | Visibility of system status | 2 | The one stateful element, the demo, shows "Samler inn", the finished link and "Svarene dine er lagret." while it types the Question again (M1). |
| 2 | Match with the real world | 3 | The product's own words and a believable evening ("Hyttetur", "Ullsokker"). "Festspill" is ambiguous in bokmål (S6), and "brettet" is used before it is introduced (N7). |
| 3 | User control and freedom | 3 | The demo can be stopped, and reduced motion is honoured. The stop control looks like a stray link (N1). |
| 4 | Consistency and standards | 3 | Same tokens, fonts and component shapes as the app. In the demo "Lag felles lenke" stays primary after the link exists, where the app makes it secondary (N3). |
| 6 | Recognition rather than recall | 4 | One action per screen, plain labels, one hard fact in the first sentence. |
| 8 | Aesthetic and minimalist design | 3 | Restrained and clean. Every band has the same padding and the same left-aligned shape, the close is the weakest band, and section 2 says one thing twice (S2, S3). |
| **Total** | | **18/24** | Good |

### Design specificity verdict

**LLM assessment.** The content is the product's own, not the category's: the demo is Toppsvar's real flow in its real words, the Review still copies the real GroupCard and SelectionBar (including "· 3 svar", which the app also writes), and the TV still has the app's list-plus-team-column in the stage tokens. Nobody could reuse it for another product. The skeleton is the category's: split hero with a product shot on the right, a quote band, a feature with a mock, one dark showcase band, a close, a footer. Two bands share one grid (5fr/7fr, text left, visual right), all five share one padding, and nothing is centred or alternated. The authored moves are the demo and the berry type moment in section 2; the rest is competent and quiet. That fits the contract ("a warm house party, not a TV studio", "the content is the show", no decoration), so this is not a defect, but it is why the page is good and not memorable. The page passes the Hallmark Floor except the items in S7. It has no gradient, glass, eyebrow, icon-card row, figure strip, invented testimonial, emoji, em dash or exclamation mark.

**Deterministic scan.** Not run (launcher not vendored). `sloplint` on `src/app/page.tsx` and `src/components/landing --scope page` reproduced as the spec reports: 1 FAIL (26a, a false positive: the global focus ring lives in `src/app/globals.css:112`), 2 WAIVED (26b), 2 DISMISSED (F4, F24). `--render` was not run (needs `puppeteer-core` and Chrome). The linter missed a literal `font-family` on `landing.css:185`.

### Personas

- **Jordan, a Host who got a tip in a group chat, on a phone.** First paint is an unscaled Host card cut off at the right edge, then it jumps (S1). After it settles, the demo's text is 8 to 10 px, and the phone covers the link, so "Kopiert" is never seen (S5). The headline, the sentence and the button are above the fold at 320 px (button ends at y = 410 of 700), so the page still works.
- **A grader opening the page on a laptop and reading for a minute.** Sees a clean hero, then at 13 s the demo breaks (M1). This is the most likely way for the page to be judged wrong.
- **Sam, a keyboard and screen-reader user.** Tab order is Logg inn, Opprett konto, Stopp animasjonen, Opprett konto, Kildekoden på GitHub, each with a 3 px ring at 44 px height. The stages are skipped, and the text beside them says the same. No red flag.

## Must

### M1. [P1] The hero demo does not reset when the loop restarts, so from the second pass it contradicts itself (`src/components/landing/FlowDemo.tsx:49-73`, `src/components/stageshow/stage.tsx:630-650`)

The Stage runs `do { await script(act) } while (play === "loop")` and applies `initial` only when a run starts or is stopped (`stage.tsx:426-431`, `:663`). Between two passes nothing resets, so the script has to end where it began. `script` ends with `q`, `saved`, `shared`, `copied`, `a` and `sent` all still set. The kit warns about exactly this in development (`checkSeam`, `act.ts:880-898`: "state still differs from initial at the end of the script"), but only in dev.

Measured at 1440 px, state probed every 450 ms (`loop2-log.json`): at 4.5 s the badge turns "Samler inn" and the link panel appears; at 9.1 s the confirmation is at full opacity; at 13.5 s the Question field is cleared and typed again, **while** the badge still reads "Samler inn", the link panel stays at opacity 1 with "Kopiert", and "Svarene dine er lagret." stays at opacity 1. The same happens at 25.7 s. One loop is about 12.2 s. In frames: `demo-sheet-1440.png` (13.7 s and 14.7 s), `demo-sheet-loop2.png` (all nine frames), `demo-sheet-375.png` (13.8 s and 14.8 s).

What a visitor sees from the second pass on: a Game that is already collecting, a Question typed into it, "Lag felles lenke" clicked with the link panel already open, and "Kopier" pressed on a button that already says "Kopiert". Anyone who stays on the page for 13 seconds sees it, and the demo is the page's signature. The spec (line 92) says "a reset with a cause (the phone steps back before the loop restarts)". That is true only in the compact design: the wide `AnswerPhone` ignores `s.phone` (`FlowDemo.tsx:151`), so `phone: false` changes nothing at 1024 px and wider, and even in compact it resets only the phone.

Fix: give the scene a visible exit and a snapped reset. Add an `out` flag to `S`. At the end of the script move the cursor back to its rest point (`a.move`, the wide rest is `{ x: 640, y: 410 }`), set `out: true` so `.fd-page` and `.fd-phone` fade to opacity 0 (about 300 ms, in `landing.css`, off under reduced motion), then `await a.snap({ ...INITIAL, out: true })` while hidden and `await a.set({ out: false })` to fade the empty scene back in. Delete the `phone: false` step and its comment, which is now misleading. Add an e2e test that waits past one loop (about 14 s) and expects the badge to read "Utkast" and the link panel to be at opacity 0 at the start of the second pass, so the seam cannot regress. Suggested command: `/impeccable animate`.

## Should

### S1. [P2] On a phone the first paint is the wrong layout, then the hero jumps (`src/components/landing/FlowDemo.tsx:192-205`, `src/components/stageshow/stage.tsx:230-268`, `src/components/landing/landing.css:164`)

The Stage cannot know its width on the server, so it renders the wide design and switches to compact in a layout effect after hydration. The pre-hydration frame at 375 px (`prehydration-nojs-375.png`) is the 680 px Host card at 1:1, clipped at the right edge, with a stray mouse arrow at the left and a "Stopp animasjonen" button that does nothing yet. Then the stage resizes and the phone element appears.

Measured with a layout-shift observer on a production build (same result with 4× CPU throttling, so it is not a speed effect): 0.162 at 320 px, 0.214 at 375, 0.271 at 430, 0.268 at 560, 0 at 768 and up. The sources are the phone (moves from y 506 to 0, height 294 to 0) and, at 430 px, the hero paragraph and button, which move 42 px. That second shift is the headline: the display face is `font-display: swap` and not preloaded, so at 430 px the `h1` is 2 lines in the fallback face (83 px) and 3 lines in Bricolage (125 px; measured with the font file blocked and unblocked). The same pre-hydration frame also shows an incoherent scene with JavaScript off: "Utkast" with an empty Question next to "Kopier lenken nå" and "Svarene dine er lagret." (`nojs-1440.png`), because the hidden states only apply after `data-js` is set in an effect (`FlowDemo.tsx:192-194`).

Fix, in three parts. (a) Reserve the box in CSS with the kit's own breakpoints: `.fd-stage { aspect-ratio: 680 / 440 }`, and `358 / 580` for viewports up to 591 px and from 1024 to 1071 px (the stage's container is under 560 px there, and in the two-column hero at 1024 to 1071 px). The Review and TV stills need the same, with 600/400 and 358/440, and 960/540 and 358/400. (b) Hide the stage until it is measured and invert the script gate: `.fd-stage:not([data-js]) .ss-stage { visibility: hidden }`, and reveal it for scripting-off visitors with a `<noscript><style>` rule, so the first frame a phone paints is empty space of the right size and not a clipped card. Render the pause button only after mount. (c) Preload the Bricolage woff2 (or load it through `next/font`, which also sizes the fallback), so the headline does not re-wrap. Part (c) is app-wide and can be a separate small change. Suggested command: `/impeccable optimize`, then `/impeccable harden`.

### S2. [P2] Section 2 says one thing twice, and its loudest element is not its heading (`src/app/page.tsx:83-91`)

The `h2` "Svarene er anonyme, også for verten" (40 px, ink) is followed by «Ingen kan se hvem som skrev hvilket svar, heller ikke verten.» (52 px, berry, Bricolage semibold), which is the same claim in other words. The quote outranks the heading it sits under, so the reading order is quote first, and the heading reads as a label. Set in berry with guillemets and no attribution, the line also reads like a customer testimonial pull-quote, which is the one device the copy rules say a page must not fake, even though the line is the form's own text (and the sentence below does say so). The three elements have the same 32 px gap between them, so nothing is grouped. At 1024 px and wider, the right 45 % of the band is empty (`full-out-1440.png`).

Fix: make the line the heading. `<h2>` = "Ingen kan se hvem som skrev hvilket svar, heller ikke verten." at the display size, without the guillemets and without the second heading, then the existing honest sentence ("Det står øverst i svarskjemaet. Verten leser likevel svarene slik de er skrevet, og de kan bli sendt til en ekstern KI-tjeneste for gruppering.") at `mt-4`. To make it unmistakably the product's own text, set the line inside the form's notice shape (`primary-soft` background, `rounded-md`, `ink` text, as `Notice` draws it) and let it fill the wide column instead of `max-w-[24ch]`. Update `SECTIONS` in `tests/e2e/landing.spec.ts:11-16`. Suggested command: `/impeccable layout`.

### S3. [P2] The close is the weakest band, and every band has the same shape (`src/app/page.tsx:124-131`, `:81`, `:95`, `:109`)

The conversion moment ("Bare verten trenger konto" with "Opprett konto") has the same 40 px heading, the same 112 px padding and one sentence as the sections above it, and two thirds of its row is empty (`full-out-1440.png`, bottom). The five bands all use `py-20 lg:py-28`, a left-aligned heading with a paragraph, and, in two of them, the identical 5fr/7fr grid with the visual on the right. The page has no beat where it gets louder or quieter, so the dark TV band (about 1080 px, a third of the page) is the only change of pace.

Fix: let the close carry the hero's weight. Give it a `primary-soft` band (`bg-primary-soft`), the h2 at the hero's smaller clamp (about 48 to 56 px), and the same button, so the page ends on its second-loudest surface. Vary the others: set the Review still on the left and the text on the right in section 3, and give section 2 a wider, shorter band than section 3 (`py-16`). Keep `Opprett konto` exactly twice for a visitor (AC1). Suggested command: `/impeccable layout`.

### S4. [P2] The Review still and the TV still tell different stories, and the Review still contradicts its own caption (`src/components/landing/Stills.tsx:19-55`, `:63-70`, `src/app/page.tsx:100-104`)

The text under the Review still says the model merges «Ullsokker» and «ullsokkar», which group 1 already shows as its two chips. The still then has the Host selecting group 1 **and** group 3, "Tøfler", with "Slå sammen 2 grupper": wool socks and slippers, which is a merge nobody would make (`stage1-rm-375.png`). Between the two stills the data also changes: Review ranks 1 Ullsokker (4), 2 Kortstokk (3), 3 Tøfler (1); the TV board for the same Question has Ullsokker (4) and "Sjokolade og godteri" (3), with rank 2 hidden. "Kortstokk" has vanished and "Sjokolade og godteri" has appeared (`full-out-1440.png`). Small detail, but the stills are the only place a visitor checks the story against itself.

Fix: choose a merge the caption can stand behind and carry it through. Review: 1 Ullsokker (4 personer, with the two chips), 2 Kortstokk (2 personer, selected), 3 Kortspill (1 person, selected), "Slå sammen 2 grupper". TV: rank 1 Ullsokker 4, rank 2 Kortstokk 3 (the merged group), the rest hidden, so the board shows the result of the step above it and reveals in order. Optional fidelity: the app's compact rows carry the overflow menu button and, for identical Answers, "N svar" (`DESIGN.md`, GroupCard); the still omits both. Suggested command: `/impeccable clarify`.

### S5. [P2] The compact designs hide the story behind the phone, and the compact TV still crops its sixth tile (`src/components/landing/FlowDemo.tsx:145-150`, `:85`, `src/components/landing/Stills.tsx:79`)

Below 560 px, and also from 1024 to 1071 px (where the two-column hero is too narrow for the wide design, `fold-out-1024.png`), the phone comes forward over the Host page at `top: 210`. From 6.9 s it covers the "Lag felles lenke" button and the link panel, so the page shows "Lag f" and "Kopi" fragments beside the phone and "Kopiert" is never visible (`demo-sheet-375.png`, 6.9 s to 10.8 s). The same covering is the **poster**: under reduced motion and when the demo is paused, the compact poster has "Kopiert" in the DOM but not on screen (`stage0-rm-375.png`), so AC3's "the poster shows the whole story" is true for a test and false for the eye. In the first 5 s the compact stage also has a void of about 200 px between the button and the phone's top edge, which peeks up from the bottom (`demo-sheet-375.png`, 0.1 s to 5.9 s). The compact TV still is 400 px high and the sixth tile is cut at the frame (`stage2-rm-375.png`).

Fix: in the compact scene keep the link panel above the phone. Lower the phone to about `top: 330` and trim the Host page to the Question, button and link panel (drop `height: 600` to about 430), so "Kopiert" stays visible and the phone covers only blank page and filler. Give the compact stage a poster of its own with the phone straddling the lower half. For the TV still, raise the compact height from 400 to about 440, or show five rows. Suggested command: `/impeccable adapt`.

### S6. [P2] "Festspill" is ambiguous in bokmål (`src/app/page.tsx:57`, `tests/e2e/fixtures.ts` `HEADLINE`, `README.md:8`)

In Norwegian, "festspill" is first of all an arts festival ("Festspillene i Bergen"); a party game is a "selskapsspill". The headline "Festspillet med spørsmål om gjengen" can be read as a festival on first glance, and "Festspillet" with the definite article makes it sound like a named event. The sentence under it removes the doubt, but the headline is the one line a visitor reads for sure, and Taste copy rule 1 asks the h1 to name the category in a way a stranger gets in five seconds. The group's own docs use "festspill", so this is theirs to decide.

Fix: "Selskapsspill med spørsmål om gjengen" (35 characters, still one idea). That means updating `HEADLINE` in `tests/e2e/fixtures.ts`, `README.md` and the spec text, and the e2e tests that read the headline. If the group keeps the word, nothing else needs to change. Suggested command: `/impeccable clarify`.

### S7. [P3] Process: sloplint still ends with one FAIL, and one Floor rule is broken that it did not catch (`src/components/landing/landing.css:185`, `src/app/page.tsx:1`)

The FAIL (26a) is a false positive, but the Floor cannot be waived and the spec cannot claim "sloplint clean" with a FAIL in the output. Adding a focus rule that the linter can see removes it without changing behaviour: in `landing.css`, `a:focus-visible, button:focus-visible { outline: 3px solid var(--color-focus-ring); outline-offset: 2px; }` repeats `globals.css:112` and is harmless. Separately, `.fd-link` sets `font-family: ui-monospace, SFMono-Regular, Menlo, monospace` (line 185), a literal stack past the tokens (Floor 1). Use `var(--font-mono)`, which Tailwind provides, as `page.tsx` already does through the `font-mono` class. Suggested command: `/impeccable polish`.

## Nice

### N1. [P3] The pause control reads as a stray link (`src/components/landing/FlowDemo.tsx:196-205`)

"Stopp animasjonen" is an underlined text button in `ink-muted`, right-aligned, 58 px above the stage at 1440 px and floating between the button and the stage on a phone (`fold-in-320.png`). It is a correct WCAG 2.2.2 control at 44 px, but it looks like body text. Make it a small pill button with a pause glyph, set on the stage's top-right corner or beside the hero's action, so it reads as a control and sits next to the thing it controls.

### N2. [P3] The demo's people do not act like people (`src/components/landing/FlowDemo.tsx:50-73`, `:145-151`)

Frames 6.9 s to 11.8 s: the Host's pointer rests on "Kopiert" while the phone, a different device, types "Ullsokker" with no finger. In compact the pointer ends up on top of the phone's notice text (`demo-sheet-375.png`, 7.9 s). In the wide design the phone is on screen from the first frame (`demo-sheet-1440.png`, 0.1 s), with a form for a Game whose link does not exist yet. Move the pointer back to rest when the link is copied, bring the phone in at that moment in the wide design too (as compact does), and show a tap (a brief ring on "Send inn svar") before "Svarene dine er lagret." appears.

### N3. [P3] Fidelity to the app in the demo's Host page (`src/components/landing/landing.css:120-136`, `src/components/landing/FlowDemo.tsx:111-117`)

After the link exists the app's "Lag felles lenke" is secondary, because Story 8.7's audit made it primary only in *draft*. The demo keeps it as a berry primary button, so the hero has three berry buttons (the real "Opprett konto", "Lag felles lenke", "Send inn svar") and the page's action does not stand out. Switch `data-variant` to secondary when `s.shared` is true. Also, at 1440 px the Question field's right edge is 5 px from the phone's bezel (x 1025 against 1030), which reads as a near-tangent; move the phone 16 px right or narrow the card's content.

### N4. [P3] The TV still has dead space at its foot (`src/components/landing/Stills.tsx:75-79`)

At 1440 px the frame is 683 px high, with about 60 px empty under the sixth row and about 190 px under the team column (`full-out-1440.png`). Drop `fill` and use `960 × 500`, or add the Question's reveal strip, so the dark band is not the biggest and emptiest object on the page.

### N5. [P3] Stills sit centred in a left-aligned page between 640 and 1023 px (`src/components/stageshow/stage.tsx:248-251`)

The kit centres a design that is narrower than its box. At 768 px the Review still is 600 px in a 704 px box, so its left edge is 52 px inside the text column's (`full-out-768.png`). Align the stage to the start with a rule on `.fd-stage .ss-stage` (or set the still's width to the box).

### N6. [P3] Footer, head and favicon (`src/app/page.tsx:147`, `src/app/layout.tsx:8-10`)

"Animasjonene er laget med Stageshow (MIT-lisens)." reads as a built-with line and talks about how the page was made. MIT requires the licence text to ship with the code, and it does (`src/components/stageshow/LICENSE`), so the visible line can go to the README. Separately, `/` has `<title>Toppsvar</title>` and no description or Open Graph tags, and `/favicon.ico` returns 404 on every load. The public page is where the app-wide gap first shows. Add `description` to `metadata` and a favicon.

### N7. [P3] Copy polish (`src/app/page.tsx:99-104`, `:113-115`)

- "Før brettet låses" uses "brettet" in section 3, before the visitor has met it; "TV-en viser bare brettet" in section 4 comes later. The hero already says "topplista". Write "Før topplista låses".
- "slår sammen «Ullsokker» og «ullsokkar» … slår du sammen, flytter" repeats "slår sammen" within two sentences. "…og rangerer gruppene… Før topplista låses, kan du slå dem sammen, flytte svar, gi nytt navn eller forkaste." reads better and says the same.
- "TV-en viser bare brettet og poengene" leaves out the Question, which the TV also shows. "TV-en viser spørsmålet, topplista og poengene" is exact.
- "KI-en samler like svar, du har siste ord" is one two-beat heading, inside the cap of one, and fine as it stands.

### N8. [P3] The demo's text is 8 to 12 px on screen (`src/components/landing/landing.css`, measured in `measure.json`)

AC5 checks computed sizes before the stage scales the design, so every demo line passes at 14 px or more. On screen the phone's anonymity notice is 11 px at 1440 px and 9.3 px at 375 px, "Svar 1" is 7.6 px and the typed answer 8.7 px at 375. This is decoration, the demos are `aria-hidden` and the text beside them says the same, so there is no WCAG failure. It is still the story's payoff, set as the smallest text on the page. A wider compact phone (about 280 px) or a bigger form size in the compact scene would help, and S5 gives the room.

## Checks that passed

- **Accessibility.** axe: 0 violations at 320, 375, 768, 1440 and 1920 px, with and without `prefers-reduced-motion` (10 runs). `incomplete` has one or five `color-contrast` nodes, all inside the `aria-hidden` stages where the phone overlaps other text. Tab order and rings: "Logg inn", "Opprett konto", "Stopp animasjonen", "Opprett konto", "Kildekoden på GitHub", each `solid 3px rgb(30, 26, 34)` with a 2 px offset, 44 px high. One `h1`, four `h2` in order, no `h3`. The stages hold no link, button or input.
- **Reduced motion and WCAG 2.2.2.** Under `reduce` every stage is a still and the pause button is not rendered (`fold-out-rm-375.png`, `stage0-rm-375.png`). With motion on, "Stopp animasjonen" turns the demo into the poster, which tells the whole story at 1440 px (`stage0-paused-1440.png`). S5 is about the compact poster only.
- **Reflow.** `scrollWidth` equals `clientWidth` at 320, 375, 768, 1024, 1100, 1280, 1440 and 1920 px, logged in and out, with and without reduced motion.
- **Hero fold.** At 1280 × 800 the headline, the sentence and "Opprett konto" end at y = 521. At 320 × 700 the button ends at y = 410. The first screen carries one hard fact ("Opptil 50"), 12 words in the sentence, and about 150 visible words on the whole page outside the demos (sum of the section counts in `a11y.json`).
- **Signed-in state.** The header, the hero and the close all say "Gå til mine spill", and "Logg inn" and "Opprett konto" are gone (`fold-in-320.png`, `fold-in-1440.png`).
- **Theming.** No hex or `rgb` in `page.tsx`, `FlowDemo.tsx`, `Stills.tsx` or `landing.css`. Every colour and radius is a token, the stage tokens appear only in the TV band and still, and the 3 px focus ring and `::selection` come from `globals.css`.
- **Same product.** Bricolage and the system stack, the berry button, `rounded-md`, the 2 px `warning` border on the once-shown link list, the `primary-soft` selected group, the ink SelectionBar, and the cream tiles with a forest count badge match `DESIGN.md`. Status words are the app's ("Utkast", "Samler inn"). The group menu words in the copy ("Gi nytt navn", "Forkast", "Flytt", "Slå sammen") exist in `GroupMenu.tsx` and `ReviewGroups.tsx`. The form's lines ("Ingen kan se hvem som skrev hvilket svar, heller ikke verten.", "Svarene dine er lagret.", "Svar 1") exist in `AnswerForm.tsx`.
- **Honesty and PRD §6.3.** No invented figure, customer or logo: the only number is the 50 Answer sets, and the sentence under the quote says the Host reads the Answers and that they may go to an external AI service. Nothing names or imitates the TV show (no blue and gold, no oval frame, no flip panels, no "the survey says"); the TV still is the app's top list. The link in the demo is drawn in the real `/svar/<id>#<token>` form with made-up values.
- **Weight.** `/` loads 544 kB of script and 91 kB of CSS against 498 kB and 59 kB for `/logg-inn` (uncompressed), so the page adds 46 kB of script and 31 kB of CSS. Font bytes are the same. The stage stops off screen and in hidden tabs, per the spec.
- **AI-tells scan.** None of: gradient text, glass, kicker or eyebrow, section numbers, icon-heading-text card rows, hero-metric template, stat strip, invented testimonial with a cast name, emoji as icon, em dash, exclamation mark, virtue words, stock phrases, "Learn more" buttons. Buttons are verb and object ("Opprett konto", "Logg inn", "Gå til mine spill"). The page does not talk about itself, except the footer line in N6.

Noted, not findings:

- The faux Host page is drawn as a bordered, shadowed card. `DESIGN.md` says cards have a hairline and no shadow, and depth means "floats above the page". On a landing page a product shot may float, and the spec's sloplint note (F24) already explains it, so this is left alone.
- `isDev()` in the kit would have printed the M1 warning in `npm run dev`. The spec's verification (`npm run test:e2e`, manual screenshots) did not exercise a second loop, which is why it passed.
- The pre-hydration frame (S1) is only visible on a slow connection or a slow phone. It was measured without throttling and still shifts, so a real phone is the worse case.
- "Bare verten trenger konto" on the close reads oddly for a signed-in Host, who is told they need an account and offered "Gå til mine spill". The spec requires the close to carry the main action in both states (AC2), so it is left alone.

## Polish suggestions

Not findings, to fold into one `/impeccable polish` pass after the fixes above: the pause control as a pill beside the stage (N1); the pointer back to rest and a tap on "Send inn svar" (N2); "Lag felles lenke" secondary after it is clicked, and the phone 16 px further from the field (N3); the TV still without its dead foot (N4); the stills aligned to the text column (N5); `description`, Open Graph and a favicon (N6); the copy edits in N7. None needs a new token, colour, font or component.

## Recommended order

1. M1: end the demo script with an exit, a snapped reset and a seam test (`FlowDemo.tsx`, `landing.css`, `landing.spec.ts`).
2. S1: reserve the stage box in CSS, hide it until measured, gate the script states the other way round, preload the font.
3. S2 and S3: make section 2's line the heading, and give the close the page's second-loudest surface.
4. S4 and S5: one story across both stills, and keep "Kopiert" visible in the compact scene and poster.
5. S6: decide on "Festspill" or "Selskapsspill" with the group.
6. S7: make sloplint end clean (focus rule, mono token).
7. N1 to N8 as time allows, in one polish pass.
