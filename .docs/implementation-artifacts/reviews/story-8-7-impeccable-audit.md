# Story 8.7 impeccable audit (audit)

Branch `epic-8-felles-lenke`, scope Story 8.7 (shared Invite link for a group chat), `git diff main...epic-8-felles-lenke`. Mode: Operate. Contract: `DESIGN.md` and `EXPERIENCE.md` in `.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/`, including the 2026-11-29 amendments for Story 8.7. Microcopy was read against `design-taste-frontend/references/copy*.md` (plain words, buttons name their action, errors name the problem and the recovery). The launcher was unavailable, so the bundled detector did not run. This is a source audit checked against fresh screenshots. The app was built with `npm run build` and started with `npm run start` on port 3123, on an empty PGlite database, with the replay judge and no model key. Playwright registered an invented Host and made a Game with two Questions. It captured the Invite-link panel in *draft* with no Questions (both buttons disabled) and with two Questions, the "Åpne innsamlingen?" dialog for a shared link and for personal links, and the once-shown link list for a shared link. It then opened Collection with the shared link and captured the Game page with fewer than three and with four Answer sets, each submitted from its own browser context through the one link. It captured the revoke dialog (empty paste, unknown link, a real revoke of a shared link and its replacement list), a second shared link made in *collecting*, and keyboard focus after each step. A second pass filled the Game to 50 Answer sets, submitted the 51st through the answer form and opened the Host page at the cap. Two probes covered failure states: a delayed server action to test overlapping clicks, and an aborted server action for the network error. Host pages were captured at 1280×900 and 360×780, and the answer form at 360 and 1280 px. Two trial layouts (a relabel of the personal controls and a split of the panel sentence) were applied to the DOM only and photographed; nothing in the repo changed. The PNGs are kept outside the repo, in `/private/tmp/claude-501/-Users-sondrealfnes-Documents-Molde-G101-alfnes-sarjomaa/258230a0-8f31-4584-b053-8d512f592f5b/scratchpad/imp87/shots/`. File names are cited below.

Files in scope: `src/components/InviteLinkPanel.tsx`, `src/components/OnceLinkList.tsx`, `src/components/RevokeLinkPanel.tsx`, `src/components/ProgressCount.tsx`, the *draft* and *collecting* sections of `src/app/spill/[id]/page.tsx`, the `ANSWER_SET_CAP_REACHED` message in `src/lib/errors.ts` as it shows on `src/components/AnswerForm.tsx`, and the amended rows of `EXPERIENCE.md`.

## Scores

| Dimension | Score | Key finding |
|---|---|---|
| Accessibility | 4 | Every control has a visible 3 px `ink` ring, a 44 px or 48 px target and a name that contains its visible text. axe found no violation in any of the 11 states it ran on. Dialog focus starts on "Avbryt" and returns to the trigger. All text pairs are token pairs at 6.13:1 or better. |
| Performance | 4 | No new client data, no motion, no new font. The pending label appears after the existing 300 ms delay. |
| Theming | 4 | Only existing tokens and component classes. No hex in the diff. |
| Responsive | 4 | No horizontal scroll at 320, 360 or 1280 px. The once-shown link wraps with `break-all` at 360 px. The dialogs stack their buttons at 360 px. |
| Implementation integrity | 2 | The two creation buttons share one in-flight call but guard it separately, so an overlapping click can overwrite links that are shown once (M1). One answer-form line is wrong for the new link kind (S1). |
| **Total** | **18/20** | Excellent by score, with one must-fix before the PR and four should-fixes. |

Verdict on integrity: pass with one defect. The story adds one primary button, one sentence, one `shared` prop on three existing components and no new page, colour or icon. The panel keeps the contract's structure: OnceLinkList, ConfirmDialog, ProgressCount and the revoke panel are all the existing components, and the copy changes are the ones `EXPERIENCE.md` records. The one defect is state handling, not design: `create()` has no guard of its own, and the old guard (one button) went away when the panel got two.

## Must

### M1. [P1] An overlapping click on the other create button overwrites the once-shown links (`src/components/InviteLinkPanel.tsx:75-77`, `:165`)

Steps, measured in *collecting* with the server action delayed by 1.5 s:

1. Click "Lag felles lenke". The button shows "Lager lenke …" with a spinner (`12-pending-shared-360.png`). "Lag lenker" beside it is still fully enabled and has no `aria-busy`.
2. Click "Lag lenker" with the count at 2. Both calls reach the server.
3. When both have answered, the OnceLinkList shows **two** links, the personal batch. The shared link is gone from the screen. After a reload the panel says "4 av maks 50 lenker brukt." (1 existing + 1 shared + 2 personal), so the shared link exists but nobody can see it.

The lost link cannot be recovered or revoked, because revoke needs the pasted link. It stays an active shared link, which also hides "av N" in ProgressCount for the rest of the Game. By the same code, a personal batch followed by a click on "Lag felles lenke" loses the whole batch, up to 49 links (not driven, same path). The cause is that `pending={pending && busy === kind}` guards only the busy button, and `create()` returns nothing on `pending`. Before Story 8.7 one button covered both, and `Button`'s own `if (pending) return event.preventDefault()` was the guard. In *draft* the open modal dialog keeps the other trigger out of reach, so only *collecting* is exposed. It needs a slow request and an impatient second click, which a cold Vercel function and Neon can give, but when it happens the loss is permanent and silent.

Fix: add `if (pending) return;` as the first line of `create()`. To make it visible, pass `pending={pending}` to both buttons and `pendingLabel` only on the busy one (`busy === kind ? "Lager lenke …" : undefined`), so the idle button gets `aria-busy` and ignores clicks without changing its label. Add an e2e step with `page.route` delaying the POST, clicking both buttons and expecting one list with one link. Suggested command: `/impeccable harden`.

## Should

### S1. [P2] The answer form's footnote tells a shared-link participant the wrong thing (`src/components/AnswerForm.tsx:495-496`)

Under the submit button, and in the same view as the over-cap message (`09-answer-over-cap-view-360.png`): "Utkastet lagres bare på denne enheten. Sender du inn fra en annen enhet, erstatter det de forrige svarene." That is true for a personal link. On a shared link a second device **adds** an Answer set. A participant who answered on the phone and sends a "correction" from the laptop gets two sets, and the Host counts both toward the three-set floor and toward the 50 cap. The spec says `AnswerForm.tsx` needs no change, but its `EXPERIENCE.md` wireframe (lines 185 and 189) carries the same line, and Story 8.7 changed what it means. The form cannot tell the kinds apart, since no kind may reach a Participant response.

Fix: use a line that is true for both kinds, for example "Utkastet lagres bare på denne enheten. Svarene du har sendt, kan du bare se og endre herfra." It drops the personal-link warning that another device replaces the set. If the group wants to keep it, `openInviteLink` could return `shared` to the holder of the link, which reveals nothing the Participant lacks, but that goes against the spec's "no kind in any Participant response", so the group should decide. Update the wireframe lines in `EXPERIENCE.md` and any test that names the text. Suggested command: `/impeccable clarify`.

### S2. [P2] The over-cap message names the problem and no way out (`src/lib/errors.ts:41`)

The form shows the exact contract text in a `danger` Notice above the submit button (`09-answer-over-cap-view-360.png`, `09-answer-over-cap-view-1280.png`). It is a `role="alert"`, `danger` on `danger-soft` at 6.13:1, the draft is kept, and focus stays on the button. The text says "Spillet har allerede fått 50 svar, som er maks. Svaret ditt ble ikke sendt." and then nothing. The participant sees a button that will refuse again, and nothing says who can act. The copy rule for errors is the problem plus the recovery, and here the only recovery is that the Host learns about it.

Fix: "Spillet har allerede fått 50 svar, som er maks. Svaret ditt ble ikke sendt. Si fra til den som delte lenken." The exact text is in `EXPERIENCE.md` (Answer form, error column) and the integration test AC4, so update both. Suggested command: `/impeccable clarify`.

### S3. [P2] The Host has no sign that Answer sets are being refused at 50 (`src/components/ProgressCount.tsx:17-20`, `src/components/InviteLinkPanel.tsx:191-194`)

At the cap the Host page reads "50 svar mottatt" and nothing else (`10-host-at-cap-1280.png`). It looks like any other count. The only ceiling the page names is "av maks 50 lenker brukt", which is about links, and the panel sentence says a shared link means "alle svarer via den", which reads as unlimited. The 51st person is turned away and only that person knows. A Host who is waiting for a late friend has no way to tell the Game is full.

Fix: in `ProgressCount`, when `submissions === ANSWER_SETS_MAX`, add one static sentence under the figure: "Spillet tar ikke imot flere svar." It is exact from three anyway, so it leaks nothing, and it stays static (no live region), as UX-DR6 asks. Optionally put the number in the panel sentence: "…og alle svarer via den, opptil 50." Suggested command: `/impeccable clarify`.

### S4. [P2] *Collecting* has two primary buttons 180 px apart (`src/components/InviteLinkPanel.tsx:117`)

With four Answer sets the page shows "Steng innsamlingen" and "Lag felles lenke" as solid berry buttons of the same weight (`05-collecting-shared-4-1280.png`). `EXPERIENCE.md` (Game page table) gives *collecting* one primary action, "Steng innsamlingen", and `DESIGN.md` says "One primary per view region". Before Story 8.7 "Lag lenker" was also primary in *collecting*, so this is partly inherited, but the 8.7 amendment made the shared button primary everywhere and left the table unchanged. Below three sets "Steng innsamlingen" is faded to 60 %, so the shared button is then the only strong one, which is right. From three sets the page has two calls competing.

Fix: `const variant = shared && state === "draft" ? "primary" : "secondary";`. In *draft* the shared button stays the one primary, as the table asks ("Lag invitasjonslenker"). Say in the 8.7 row of `EXPERIENCE.md` that in *collecting* both are secondary. Suggested command: `/impeccable layout`.

## Nice

### N1. [P3] The once-shown list reads plural for one link, and the shared sentence is hard to read (`src/components/OnceLinkList.tsx:112`, `:115-119`, `:164`)

A shared link, and a revoke, always gives exactly one link, but the panel says "Kopier lenkene nå", "…lagrer vi ikke lenkene, så de kan ikke vises igjen." and "Jeg har kopiert lenkene" (`04-once-shared-panel-360.png`), and in between "Del lenken bare med gruppa, for alle som har den, kan svare." The last one reads badly: "for" can be taken as "because" or as "for everyone", and the two commas split the subject from its verb.

Fix, cheap part: "Del lenken bare med gruppa. Alle som har den, kan svare." Fix, full part: when `links.length === 1`, "Kopier lenken nå", "…lagrer vi ikke lenken, så den kan ikke vises igjen." and "Jeg har kopiert lenken". The full part touches 21 e2e lines that name "Jeg har kopiert lenkene" and several `EXPERIENCE.md` rows, so the group may take the cheap part now and the rest later. Suggested command: `/impeccable clarify`.

### N2. [P3] Verdict on the open question: do not relabel the personal controls; move the sentence instead (`src/components/InviteLinkPanel.tsx:191-194`, `:199-219`)

The builder asked whether "Antall lenker" and "Lag lenker" should become "Antall personlige lenker" and "Lag personlige lenker". **No.** Trial in the DOM at 1280, 360 and 320 px:

- The label "Antall personlige lenker" wraps to three lines, because the `TextField` column is the 112 px field (`w-28`). The button's `mt-6` alignment then puts it 36 px above the field instead of beside it (`14-relabel-trial-360.png`: button top 719, field top 755).
- The button "Lag personlige lenker" is 189 px wide. It fits beside the field at 360 and wraps under it at 320.
- The accessible names "Lag lenker" and "Antall lenker" are used on 22 lines across 8 e2e files, the e2e fixtures, `TRACE.md` and `EXPERIENCE.md`.
- The pair is not ambiguous in practice: "Lag felles lenke" is primary and says "felles", and the other control is a number plus "Lag lenker", directly beside each other, and the panel sentence defines both terms.

The real defect is distance. "Personlige lenker sender du til én og én." sits above the shared button, two blocks away from the controls it describes (`02-draft-panel-360.png`). Fix: split the paragraph. Keep "En felles lenke deler du i gruppechatten, og alle svarer via den." above the shared button, and put "Personlige lenker sender du til én og én." directly above the "Antall lenker" row, with `mt-6` above it and about `mt-3` below it (`14-split-sentence-trial-360.png`). No new words, no label change, no test change. Suggested command: `/impeccable layout`.

### N3. [P3] After "Jeg har kopiert lenkene" on a shared link, focus lands in the personal count field (`src/components/InviteLinkPanel.tsx:59`, `:182`)

Measured focus is `INPUT:count` (`11-focus-after-done-360.png`). A keyboard or screen-reader user who has just made a shared link is dropped into the number field of the other path ("Antall lenker, 1, spinbutton"). It is not a WCAG failure, but the focus order no longer follows the task.

Fix: keep the kind of the closed list, and focus the "Lag felles lenke" button after a shared list and the count field after a personal one. `Button` takes a `ref` in React 19. Suggested command: `/impeccable harden`.

### N4. [P3] The close-gate reason still says "Lag flere lenker" when a shared link is active (`src/lib/errors.ts:44`, shown by `src/components/CloseCollection.tsx:91`)

Under the faded "Steng innsamlingen": "Du trenger minst 3 innsendte svar før du kan stenge. Det beskytter anonymiteten. Lag flere lenker, vent litt, eller slett spillet." (`05-collecting-shared-lt3-360.png`). With a shared link the Host's next step is to send it to more people, not to make links. The line is unchanged by 8.7, but 8.7 made it wrong in a new case.

Fix: pass `progress.shared` to `CloseCollection` and read "Del lenken med flere, vent litt, eller slett spillet." in that case, with the current sentence otherwise. The contract text in `EXPERIENCE.md` (Close Collection) gets a second form. Suggested command: `/impeccable clarify`.

## Checks that passed

- **Draft panel.** The primary "Lag felles lenke" sits under one sentence, with "Antall lenker" and the secondary "Lag lenker" below it and "{issued} av maks 50 lenker brukt." last (`02-draft-1280.png`, `02-draft-panel-360.png`). Targets measure 44 px (buttons) and 48 px (field). Tab order is "Lag felles lenke", "Antall lenker", "Lag lenker", "Lim inn lenken", "Trekk tilbake og lag ny", "Slett spillet", each with a 3 px `ink` ring.
- **Empty state: no Questions.** Both buttons are `aria-disabled` at 60 % and both carry `aria-describedby` to "Skriv minst ett spørsmål først." (`01-blocked-360.png`, `01-blocked-1280.png`). The reason sits under the personal row, not under the primary button, as `DESIGN.md` says ("directly below"); it is 110 px away at 360 px and read by assistive technology through both buttons, so it is left alone.
- **Dialog for a shared link.** "Åpne innsamlingen?", "Du har lagret 2 spørsmål.", "Spørsmålene låses når du lager lenken, og kan ikke endres etterpå." The personal variant reads "…de første lenkene…" (`03-dialog-shared-360.png`, `03-dialog-shared-1280.png`, `03-dialog-personal-360.png`). Focus starts on "Avbryt". Esc returns focus to "Lag felles lenke". The buttons stack at 360 px. axe: no violation.
- **Once-shown list for a shared link.** The `<h3>` takes focus. The link wraps with `break-all` at 360 px. "Kopier" has the accessible name "Kopier lenke 1". With the clipboard blocked the status region says "Marker og kopier lenken selv." (`04-once-shared-1280.png`, `04-once-shared-360.png`). axe: no violation.
- **ProgressCount.** "færre enn 3 svar mottatt" with one and two sets, "4 svar mottatt" with four and "50 svar mottatt" at the cap, never "av N" with a shared link, and the fixed sentence "Du ser bare antallet, aldri hvem som har svart." stays (`05-progress-4-1280.png`, `05-progress-4-360.png`). No live region, no bar, no motion. `display` figure on `body` text.
- **Second shared link in *collecting*.** One click makes it at once, with no dialog, and the list shows (`06-once-second-shared-1280.png`).
- **Revoke.** The dialog text is the same for every link: "Alle svar som er sendt inn via den, slettes. Du får én ny lenke, som vises bare én gang." Focus starts on "Avbryt" (`07-revoke-dialog-1280.png`, `07-revoke-dialog-360.png`). An empty paste gives the inline "Denne lenken er ikke en aktiv lenke i dette spillet." with focus on the field (`07-revoke-empty-error-360.png`). An unknown link shows the same text as a danger Notice inside the dialog, and focus moves to it (`07-revoke-dialog-unknown-1280.png`). Reopening the dialog shows no stale error. Revoking a shared link returns a shared replacement with the shared sentence (`08-revoke-replacement-360.png`, `08-revoke-replacement-1280.png`). axe: no violation.
- **Over-cap message on the form.** The text is exact, the Notice is `role="alert"`, the draft ("Over-0" in the first field) is kept, focus stays on "Send inn svar", a retry shows the same message, and axe finds nothing (`09-answer-over-cap-view-360.png`, `09-answer-over-cap-view-1280.png`). The only other alert on the page is Next's empty route announcer.
- **Failure and loading states in the panel.** After an aborted server action the danger Notice shows under the button that caused it, takes focus, and reads "Fikk ikke kontakt. Sjekk nettet og prøv igjen." (`13-fail-shared-360.png`). An invalid count gives "Skriv et tall fra 1 til 46." under the field, with focus on it (`13-count-error-360.png`). A slow call shows the spinner and "Lager lenke …" after 300 ms (`12-pending-shared-360.png`). M1 covers what the idle button does meanwhile.
- **Contrast (computed from the tokens).** `ink` on `paper` 16.03, `ink-muted` on `paper` 6.89, `warning` on `warning-soft` 6.31, `danger` on `danger-soft` 6.13, `on-primary` on `primary` 8.83, `primary` on `surface` 8.83, `line-strong` on `paper` 3.70 (UI boundary). The 60 % disabled buttons are exempt from 1.4.3.
- **Reflow.** `scrollWidth` equals `clientWidth` on the *collecting* page at 320 px, and on all captured pages at 360 and 1280 px.
- **Norwegian copy.** "Lag felles lenke", "En felles lenke deler du i gruppechatten, og alle svarer via den." and "Personlige lenker sender du til én og én." read naturally, in bokmål, in the "du" form, with no exclamation marks, and "Lag felles lenke" is a verb and an object, as the copy rules ask. The exceptions are in N1 and S2.

Noted, not findings:

- The `<h2>` above the panel reads "Flere lenker" in *collecting*, so the first link a Host makes in *draft* is shown under "Flere lenker" after the refresh (`04-once-shared-1280.png`). This was already the case for personal links.
- A failure Notice from an earlier attempt stays on screen when a later count validation fails (`13-count-error-360.png`), because `setFailure(undefined)` runs after `checkCount()` (`src/components/InviteLinkPanel.tsx:77-78`). This was already the case.
- The revoke dialog says the same thing for a shared link, whose Answer sets can number up to 50. The spec fixes the text and forbids a count, and "Alle svar … slettes" is true for both, so no change is proposed.

## Recommended order

1. M1: guard `create()` against overlapping calls (one line), plus an e2e step with a delayed POST.
2. S1: make the answer-form footnote true for both link kinds, and update the wireframe lines.
3. S2: add the recovery to the over-cap message.
4. S3: say at 50 that the Game takes no more.
5. S4: make both link buttons secondary in *collecting*.
6. N2: split the panel sentence, and do not relabel the personal controls.
7. N1, N3, N4: copy and focus polish, as time allows.

## Fixes

Fix round on 2026-11-29, on `epic-8-felles-lenke`. None was rejected. The panel was photographed afterwards at 360 and 1280 px in *draft*, with the once-shown list for a shared link, and in *collecting*.

- **M1, fixed in `3f5c6a2`.** `create()` returns while a call is pending. The idle button is `aria-disabled` and keeps its label; `pending` was not passed to it, because `Button` hides the label while pending. An e2e test delays the POST by 1.5 s and sees one POST and one list.
- **S1, fixed in `546c9ef`.** The helper line reads "Utkastet lagres bare på denne enheten. Svarene du sender, kan du bare se og endre herfra." `EXPERIENCE.md` follows, both wireframe columns included (`6e0e13b`).
- **S2, fixed in `546c9ef`.** The group chose to drop the number as well: "Spillet tar ikke imot flere svar. Si fra til den som delte lenken."
- **S3, fixed in `546c9ef`.** ProgressCount adds "Spillet tar ikke imot flere svar." at 50, static, no live region.
- **S4, fixed in `1a74a60`.** "Lag felles lenke" is primary only in *draft*.
- **N1, fixed in `1a74a60`.** Singular copy with one link, and "Del lenken bare med gruppa. Alle som har den, kan svare."
- **N2, fixed in `1a74a60`.** No relabel. The paragraph is split, with "Personlige lenker sender du til én og én." right above "Antall lenker" (`mt-6` above, `mt-3` below).
- **N3, fixed in `1a74a60`.** After a shared list, focus returns to "Lag felles lenke".
- **N4, fixed in `546c9ef`.** With an active shared link the close gate ends "Del lenken med flere, vent litt, eller slett spillet."
