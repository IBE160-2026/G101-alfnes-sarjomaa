# Stories 8.8 to 8.11 impeccable audit (critique, audit, harden)

Branch `epic-8-tilbakemeldinger`, scope Stories 8.8 to 8.11, `git diff main...HEAD` (commits `83c7520` to `16a06ac`): the title autofill on `/spill` (8.8), the new `/spill/sett` page and its link (8.9), the Review page changes (8.10: "Flytt til gruppe" with one Group selected, the "Legg til svar" form, "Endre antall" in the Group menu, the "N (satt av deg)" label) and the scoring choice on Team setup with the "43 %" figures on the TV page and the Host view (8.11). Mode: Operate. Contract: `DESIGN.md` and `EXPERIENCE.md` in `.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/`, including the 2026-11-29 amendments for these stories. Microcopy was read against `design-taste-frontend/references/copy*.md` (plain words, buttons name their action, errors name the problem and the recovery). The launcher was unavailable, so the bundled detector did not run. This is a source audit checked against fresh screenshots.

The app was built with `npm run build` and started with `next start` on port 3322, on a PGlite database seeded with the demo Game ("Hyttetur med gjengen", 6 Answer sets, 3 Questions), with the replay judge and no model key. Playwright (Chromium) logged in as the demo Host and covered these things.

- **`/spill`:** title autofill across seven select sequences, the empty-title error, focus on the new link.
- **`/spill/sett`:** layout at 1280 and 360 px, accessible names, keyboard order, a delayed and an aborted "Lag spill".
- **Review:** the "Legg til svar" form (empty, bad numbers, the 40-character wide label "WWW…Ø", count 999, Esc, a delayed POST, an aborted POST, a stale tab after the Board was locked), "Endre antall" (keyboard open, select-on-focus, invalid input, Esc, save, an aborted POST), the SelectionBar with one real Group, with a Host-added Group and with an adjusted Group, a whole-Group move, and the "Ikke på brettet" section with Host-added Groups.
- **Team setup:** with two and four Teams, arrow keys on the radios, `aria-describedby`.
- **Play:** two Games in percent mode (the demo Game with Host-set Counts, and the ProtoQA set "Hjemme", where the first tile reads "43 %"), scored and unscored Reveals on the TV page at 1920×1080 and 1280×720, and the Host view at 1280 and 360 px.

axe-core ran on 18 states and found no violation in any. Reflow was measured at 320, 360, 1280 and 1280 with 200 % text. A second seeded database was used for the 320 px and stale-tab runs, because the first Game was locked and played by then. The PNGs are kept outside the repo, in `/private/tmp/claude-501/-Users-sondrealfnes-Documents-Molde-G101-alfnes-sarjomaa/258230a0-8f31-4584-b053-8d512f592f5b/scratchpad/imp811/shots/`. File names are cited below. Nothing in the repo was changed, and the server was stopped by its PID when the run ended.

Files in scope: `src/components/CreateGameForm.tsx`, `src/app/spill/sett/page.tsx`, `src/components/CreateFromSet.tsx`, `src/components/ReviewGroups.tsx` (including `AddGroup`), `src/components/GroupCard.tsx`, `src/components/GroupMenu.tsx`, `src/lib/format.ts`, `src/components/TeamSetup.tsx`, `src/components/TvBoard.tsx` (`SlotValue`), `src/components/HostPlay.tsx`, and the amended rows of `EXPERIENCE.md`.

## Scores

| Dimension | Score | Key finding |
|---|---|---|
| Accessibility | 3 | axe: no violation in 18 states. Every new control has the 3 px `ink` (or `focus-inverse` on the bar) ring and a 44 px or 48 px target, and names are correct. Two gaps: the Count field cannot be saved without the Enter key (S1), and validation errors are silent when focus is already on the invalid field (S2). |
| Performance | 4 | No new client data, no motion, no new font. The pending label follows the existing 300 ms delay. |
| Theming | 4 | Only existing tokens and component classes. No hex or `style` in the diff. |
| Responsive | 4 | No horizontal scroll at 320, 360 or 1280 px, nor at 200 % text. The 40-character wide label wraps inside its card at 320 px. The TV tiles hold "100 %" at 1920 and 1280 px. |
| Implementation integrity | 3 | The "(satt av deg)" mark is untrue after a move or merge (S3), and the position announcements do not say a Group is below the line (S4). The rest follows the contract. |
| **Total** | **18/20** | Good. No must-fix. Four should-fixes, several small polish items, and a verdict on each of the builder's two wording questions. |

Verdict on integrity: pass, with accuracy gaps in copy and one input pattern that is Enter-only. The stories add one page, one link, one form, one menu item, one radio group and one mark, all built from the existing components (`Button`, `TextField`, `Notice`, `GroupCard`, `GroupMenu`, `SelectionBar`). The design contract is respected: one primary per view region (the Review page keeps "Marker som gjennomgått" as the only primary, `/spill/sett` has five equal secondaries by design), tokens only, target sizes held, failures shown where the Host is looking (`FailureNotice` in the form, in the card and in the bar, always `role="alert"`). The defects are about words and about one missing control, not about the visual system.

## Must

None.

## Should

### S1. [P2] "Endre antall" saves only on Enter, and nothing tells the Host so (`src/components/ReviewGroups.tsx:325-366`, `:451-466`)

The inline Count field has no Save and no Cancel control and no hint (`08-count-edit-d.png`, `08-count-edit-m.png`). `onCountKey` commits on Enter and cancels on Esc; that is all. For a keyboard user on a laptop this works, and after the menu item the value is selected, so typing replaces it. For anyone else it fails:

- On iOS, `inputMode="numeric"` raises the digit pad, which has no Return key. The field then cannot be saved at all; blur neither saves nor closes it (not tested on a device, since the emulated Chromium here has no soft keyboard; the pad's missing Return key is the documented iOS behaviour). The Review page itself says "Den virker her, men blir trang." on a small screen, so a phone Host is an expected case.
- A pointer-only or voice user has to know that Enter exists. `EXPERIENCE.md` records "Enter saves, Esc cancels" as the contract, but the screen shows no such line. WCAG 3.3.2 (instructions) is at stake, and 2.1.1 for touch keyboards without Return.
- The add form next to it does it right: "Legg til" and "Avbryt" are real buttons, and Enter in a field submits the form.

Fix: give the Count edit the same two buttons as the add form, "Lagre" (secondary) and "Avbryt" (ghost), under the field in the Count cell (they wrap under it at 360 px, as the field does), and keep Enter and Esc as shortcuts. It is the smallest change that works on touch. A one-line hint "Enter lagrer, Esc avbryter." under the field would cover the desktop gap but not iOS. If the group wants no new buttons, `inputMode="text"` brings back a Return key at the cost of the digit pad, which is worse. If the missing Return key reproduces on a phone, raise this to P1. Suggested command: `/impeccable harden`.

### S2. [P2] Validation errors in the Count field and the add form are silent when focus is already on the field (`src/components/ReviewGroups.tsx:357-358`, `:742-744`)

Measured for the Count field: type "zz", press Enter. The red message "Skriv et helt tall fra 1 til 999." appears under the field (`08-count-edit-error-d.png`), `aria-invalid` and `aria-describedby` are set, and focus stays where it was. There is no `role="alert"` anywhere on the page and the polite live region is empty (`alerts after invalid count: []`, `live after invalid: ""`). A screen-reader user pressing Enter hears nothing; assistive technology does not re-read a description that changes under a focused field. That is WCAG 4.1.3 (status messages).

The add form handles the common case by moving focus to the first invalid field (`06-add-empty-error-d.png`; measured: focus lands on "Svar" after an empty submit, and on "Antall" when only the count is wrong), and a focus move re-announces the field with its description. That works when focus starts on the button. It does nothing when the Host presses Enter inside a field that is already the first invalid one, because `focus()` on the focused element is a no-op. This path was read from the code, not driven.

Fix: use the polite region the page already has. In the Count field, call `setDone({ text: result.fieldErrors.count })` next to the `setCounting` on line 358. For `AddGroup`, pass an `onInvalid(message)` prop that does the same with the first error. The rename field has the same gap (`:400-401`, existing since Story 5.4), so one helper covers all three. Suggested command: `/impeccable harden`.

### S3. [P2] Verdict on question 1: "N (satt av deg)" should change, because it is untrue after a move or merge (`src/lib/format.ts:17-18`, `src/components/GroupCard.tsx:63`)

The builder asked whether the wording is OK. **Not as it stands.** The form, a number followed by a short parenthesis, is right: it is brief, it fits the 52 px compact row, it reads on one line at 360 px (`07-after-add-wide999-m.png`), and it does not claim "personer" for a number that is no longer a head count. The words are the problem, in two ways.

1. **It claims the Host typed a number the Host never typed.** Measured: the Host sets Ullsokker to 6 (it holds 4 people), then moves Ullsokker into Kaffe (5 people). Kaffe now reads "7 (satt av deg)", and the announcement says "«Ullsokker» er flyttet til «Kaffe», nå 7 (satt av deg)." (`09-after-group-move-d.png`). The 7 is derived: the target's 5 plus the 2 the Host added to Ullsokker, as `EXPERIENCE.md` specifies. The Host entered 6 on another Group. The same happens on a merge. "Satt" says the Host set this figure; "justert" says the Host's changes are in it, which is true in every case, including a Group the Host added.
2. **"Satt av" is also an idiom for "set aside, reserved"** ("satt av tid"). Next to a number it can be read as "reserved by you". "Justert av deg" has no second reading.

Recommendation: `"7 (justert av deg)"`. The text lives in one place (`format.ts:18`), so the change is one line, two lines in `tests/integration/review.test.ts` (`:1907`, `:1909`), four in `tests/e2e/review-counts.spec.ts`, and the amended rows in `EXPERIENCE.md`, the PRD and `epics.md`. If the group prefers the current words, the minimum is to accept that the mark is imprecise after a move.

A related gap, same files: once a Count is changed, the Host cannot see what the Answers alone give. The card shows 6 and the chips show "Ullsokker · 3 svar" and "Varme sokker"; the field opens on 6. To go back, the Host must remember 4. Cheap fix: a helper line under the Count field, "Svarene gir 4 personer.", from the same data the card already has. It reveals nothing the Host cannot already see. Suggested command: `/impeccable clarify`.

### S4. [P2] A Group that lands below the line is announced without saying so (`src/components/ReviewGroups.tsx:243`, `:353`, `:528`)

Adding "Tørrfisk" with Count 1 to a Board of eight puts it at rank 11, in "Ikke på brettet", where it is dashed and sunken (`11-below-d.png`). The live region says "«Tørrfisk» er lagt til med 1, plass 11." and focus moves to its heading, below the divider. A sighted Host sees the dashed card. A screen-reader Host hears "plass 11" with no hint that eight is the cut. Plain "plass" is also what a Host-added Group at rank 3 hears, so the one fact that matters here (it is not in the game) is missing. The same sentence form is used for a merge (`:243`) and for "Endre antall" ("Antallet er 1, plass 9.", `:353`). The whole-Group move (`:267`) names no rank at all, so a Group moved into a Group below the line is not flagged either.

Fix: a shared helper that appends the cut when it applies, for example `plass ${p}` plus `, under streken, vises ikke i spillet` when `p > BOARD_SIZE`, used by the add, count and merge announcements. `BOARD_SIZE` is already imported. Suggested command: `/impeccable clarify`.

## Nice

### N1. [P3] Verdict on question 2: leave the "Ikke på brettet" sentence as it is, with one optional addition (`src/components/ReviewGroups.tsx:544-547`)

The builder asked whether it is OK that "Vises ikke i spillet. Slå dem sammen med en gruppe over for at de skal telle." mentions only merge. **Yes, it is OK.** Reasons:

- Merging is still the right tool for the case the section exists for: small Groups the Judge kept apart that mean the same thing as one above. Counts add up and the label of the larger Group wins.
- The new routes do something else. "Flytt til gruppe" with one Group ticked does the same thing but keeps the target's label and, as the SelectionBar hint beside it still says "Velg minst to grupper for å slå sammen.", the bar already offers both. "Endre antall" is an editorial override, and a Host who has to be told to use it is already thinking of using it.
- The sentence is an instruction for the common path, not a claim that it is the only path. It stays one line (`11-below-d.png`, `11-below-m.png`).

If the group wants the new route findable from there, the smallest addition is "…, eller endre antallet,": "Slå dem sammen med en gruppe over, eller endre antallet, for at de skal telle." It stays in the register of the page. Do not list "Flytt" there; it would suggest two equal ways to do one thing. `EXPERIENCE.md` repeats the sentence (lines 91 and 122) and would follow. Suggested command: `/impeccable clarify`.

### N2. [P3] The bar with one Group selected crowds a hint, a label, a select and two buttons (`src/components/ReviewGroups.tsx:606`, `:619-644`, `:505-507`)

Measured with "Sjokolade" ticked at 1280 px (`09-bar-one-group-d.png`): "1 gruppe valgt", then "Velg minst to grupper for å slå sammen.", "Flytt til gruppe", the select, "Flytt" and "Fjern valg". The row overflows, so "Fjern valg" drops alone to a second line at the left, under a right-aligned group. At 360 and 320 px it stacks cleanly (`09-bar-one-group-adjusted-m.png`, `18-reflow-320-bar.png`). With a Host-added Group ticked alone the bar reads only "1 gruppe valgt … Velg minst to grupper for å slå sammen. [Fjern valg]" (`09-bar-added-group-d.png`), which is correct, since there is nothing to move.

Two small points. First, show the merge hint only when there is no move list (`n === 1 && !targetId`); with a list it adds a line the Host cannot act on and pushes "Fjern valg" down. Second, the preselected target is the top-ranked Group. For a whole-Group move that is irreversible, and the top-ranked Group can be a Host-added 999 row (`09-bar-one-group-d.png` shows its label in the select). The chip move had the same default. A "Velg gruppe" first option would force a choice, at the price of one more state, so the group should decide. Suggested command: `/impeccable layout`.

### N3. [P3] `/spill/sett`: the button position depends on the set's name and jumps on failure (`src/app/spill/sett/page.tsx:46-50`, `src/components/CreateFromSet.tsx:21,29,33`)

At 360 px "Lag spill" sits beside the heading for "Hjemme" and "Jobb og reise" and under it for the three longer names (`03-sett-m.png`), so the five sections do not line up. At 1280 px a failure Notice widens the form, and the button moves from the right edge to x 482 (`17-sett-failure-d.png`, against x 683 before). The page is otherwise clean: breadcrumb, one `h1`, five `h2` regions each named by its heading, a numbered list, and `Lag spill med «Hjemme»` as the accessible name that starts with the visible text.

Fix: put the button after each question list (the Host reads, then acts), or on its own row under the `h2`, with the Notice under it. It then sits in the same place for every set and for every state. Suggested command: `/impeccable layout`.

### N4. [P3] Title autofill loses its chain after "Jeg skriver egne" (`src/components/CreateGameForm.tsx:82-92`)

Measured: pick "Hjemme" (title becomes "Hjemme"), pick "Jeg skriver egne" (title stays, as the spec asks), pick "Mat og drikke": the title stays "Hjemme", so the next Game is named after the wrong set. Every other sequence behaves as the contract says: a typed title is never replaced, a cleared or whitespace-only title takes the set's name, an untouched filled name follows the next set. The autofill is silent for a screen reader, which is allowed here (it is not a change of context, 3.2.2), but the Host hears nothing either.

Fix: remember what the form last filled (`useState` for the filled name) and compare the title with that, not with the name of the currently selected set. One state variable, no spec change. Suggested command: `/impeccable harden`.

### N5. [P3] The scoring sentence applies to both radios and mixes two units (`src/components/TeamSetup.tsx:166-190`)

The fieldset reads well (`13-lag-percent-d.png`, `13-lag-percent-m.png`): legend "Poeng", two radios with 44 px labels, arrow keys switch the choice, the sentence is tied to the group with `aria-describedby`, the default is "Antall som svarte", and a locked-before-8.11 Board is refused with "Dette brettet ble låst før prosent fantes. Velg antall." in the Notice. Two small points. The sentence sits after both radios, so it reads as applying to both, although it is only about percent. And "…gi over 100 poeng" speaks of points where the radio speaks of percent.

Fix: put the sentence directly under the percent radio and give that input the `aria-describedby`: "Med prosent kan summen av svarene på ett spørsmål bli over 100 %, fordi hver deltaker kan gi opptil fem svar." Optionally name the legend "Poeng per svar". Suggested command: `/impeccable clarify`.

### N6. [P3] Small polish in the Review forms

- The Count field's accessible name is just "Antall", so Tab back into it later gives no Group (`:451-466`). Add `aria-label` as "Antall for «{label}»"; it contains the visible word, so 2.5.3 holds.
- In the add form the error under "Svar" sits below the "0/40" counter line while the one under "Antall" sits directly under its field, so the two do not line up (`06-add-empty-error-d.png`).
- The add form closes after each add, so adding three answers means three openings. Keeping it open with the fields cleared and focus back on "Svar" would be quicker, but the contract says it closes.
- While a Count is edited, the checkbox sits at the card's vertical centre and the rank and label at the top (`08-count-edit-error-d.png`). Cosmetic.

## Checks that passed

- **`/spill`.** The select fills an empty title, a whitespace-only title and an untouched filled name; it never replaces typed text; "Jeg skriver egne" never clears it. The link "Les spørsmålene i settene" is 168×44 px with the 3 px `ink` ring, contrast `primary` on `paper` 8.3:1 (`02-link-focus-d.png`). The empty-title error is the existing "Navnet må ha 1–80 tegn." in a `role="alert"` (`02-empty-title-error-m.png`). axe: no violation at 360 with a filled title, and none with the error.
- **`/spill/sett`.** No horizontal scroll at 1280 or 360 px. Tab order: skip link, logo, "Mine spill", "Logg ut", breadcrumb, then the five "Lag spill med «…»" buttons, each 149×44 px with the ring. The pending label shows only after the existing 300 ms. A failed create gives "Fikk ikke kontakt. Sjekk nettet og prøv igjen." in a danger Notice that takes focus. Created Games open in *ready*. axe: no violation in the normal or the failure state.
- **Review, add form.** Esc closes it and returns focus to "Legg til svar". Empty submit: "Skriv et navn." and "Skriv et helt tall fra 1 til 999.", focus on the first invalid field. The bad counts "0", "1000", "abc", "1,5", "-3" all give the same message, and " 7 " is trimmed and accepted. While a call runs the submit shows "Legger til …", is `aria-busy`, and Esc does not close the form (`10-add-pending-m.png`). A failed call shows "Endringen ble ikke lagret. Prøv igjen." under the fields and keeps the input (`10-add-failure-m.png`). A stale tab after the Board was locked gets "Brettet er allerede låst. Gå til spillet" as a `role="alert"` with the link (`19-locked-stale-add-m.png`). On success focus goes to the new Group's heading and the live region reads "«…» er lagt til med 999, plass 1." axe: no violation open, with errors, or failing.
- **Review, "Endre antall".** The menu item opens the field with the value selected and focus in it. Esc cancels and returns focus to the Group's heading, Enter saves ("Antallet er 6, plass 3."), an aborted call keeps the field and shows the failure at the top of the card (`10-count-failure-m.png`). The trigger's name is "Mer for «Ullsokker»"; the menu has three items and the focus ring on the trigger (`08-menu-open-d.png`). axe: no violation.
- **Review, one Group selected.** "Flytt til gruppe" is a real `<label for>` on the select; the options are "label (N)" sorted by Count with the moving Group left out; focus rings are the white `focus-inverse` ring on `ink`, 44 px high. A move reports "«Ullsokker» er flyttet til «Kaffe», nå 7 (satt av deg)." and focus lands on the target's heading. axe: no violation at 1280 and at 360.
- **Review, long and extreme values.** The 40-character "WWW…Ø" label wraps inside its card at 360 and 320 px (`07-after-add-wide999-m.png`, `18-reflow-320-count-edit.png`). A Count of 999 fits as "999 (satt av deg)". `scrollWidth` equals `clientWidth` at 320, 360 and 1280 px, and at 1280 with 200 % text (`18-text200.png`).
- **Team setup.** Two and four Teams, radios 20 px inside 44 px labels, arrow keys switch the choice, `aria-describedby="poeng-hjelp"` on the fieldset. axe: no violation in either choice.
- **Percent mode on the TV page and Host view.** The ProtoQA Game shows "43 %", "30 %" and, as an unscored Reveal, "7 % uten poeng" (`16-tv-set-percent-1920.png`, `16-vert-set-percent-d.png`). The value joins its sign with a no-break space, the pill is 151 to 181 px wide with no overflow at 1920 or 1280 px (`15-tv-unscored-1280.png`), and `stage-muted` on `stage-raised` for the unscored figure is 6.9:1. The Host view keeps the same figure at 360 px (`14-vert-percent-m.png`). The Team Score and the Reveal announcement stay in points ("150 poeng" after a 100 % and a 50 % tile). axe: no violation on the Host view or the TV page.
- **Contrast (from the tokens).** `ink` on `paper` 16.0, `ink-muted` on `surface` 7.4 (helper lines), `danger` on `surface` 7.2 (field errors), `danger` on `danger-soft` 6.1, `primary` on `surface` 8.8 (the secondary buttons), `focus-inverse` on `ink` 17.1. The 60 % disabled "Legg til svar" is exempt from 1.4.3.

Noted, not findings:

- **Percent mode caps at 100 %.** The demo Game has Host-set Counts of 999 and 7 against 6 Answer sets, and the TV page shows "100 %" for three tiles in a row (`15-tv-unscored-1920.png`). That is the server clamping a Count above the number of respondents, not a layout fault, and the Review screen has no hint of the base. If the group wants one, the add form's helper line could name it ("Det er 6 som har svart."); the Answer-set count is already shown on the Game page.
- **A reviewed Question is silently un-reviewed** by a Count edit or an add, as it is by a rename. The Question rail shows the mark, so it is findable. Unchanged from Story 5.4.

## Recommended order

1. S1: give "Endre antall" Save and Cancel buttons (and keep Enter and Esc).
2. S2: announce field errors through the existing polite region (count field, add form, and rename with the same helper).
3. S3: change the mark to "(justert av deg)" and add the "Svarene gir N personer." helper under the Count field.
4. S4: add "under streken, vises ikke i spillet" to the position announcements when the rank is above eight.
5. N4: fix the autofill chain with a remembered filled name.
6. N2, N3, N5, N6: layout and copy polish, as time allows; N1 only if the group wants the Count route named in the helper text.
