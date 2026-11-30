# Epic 10 impeccable audit (audit)

Branch `epic-10-to-sprak`, scope Epic 10 (Story 10.1, English and Norwegian across the app) and Story 9.2's Family Feud line and non-affiliation footer, `git diff main...epic-10-to-sprak`. Mode: Operate for the app screens, Persuade for the landing page. Contract: `DESIGN.md` and `EXPERIENCE.md` in `.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/`, including the Epic 10 amendment of Voice and Tone (English "in plain, natural English", written for an English reader and not word for word, with the term map). Microcopy was read against `design-taste-frontend/references/copy*.md` (plain words, buttons name their action, errors name the problem and the recovery, no model-written phrasing). The launcher was unavailable, so the bundled detector did not run. This is a source audit checked against fresh screenshots.

The app was built with `npm run build` and started with `npm run start` on port 3333, on a PGlite database with the replay judge and no model key. The database held the `npm run seed:sizing` Game (15 Questions, 30 Answer sets, a 200-character Question, a 40-character wide label) plus an English Host registered through the form. Playwright drove Chromium with `locale: "en-GB"` and no cookie (so Accept-Language decided), and with `nb-NO` and the language button. It captured the landing page, log in and create account (with validation errors and a wrong password), My games (empty, with Games, with a ready-made set), the sets page, the Game page in *draft* (empty and with Questions), the "Start collecting answers?" dialog, the once-shown link, *collecting* (fewer than 3, and 3 answers), the revoke dialog (unknown link), the close dialog, *in review*, Review (merge, the more menu, rename, change count, add answer, mark reviewed, the lock dialog, then the 15-Question stress Game), the *ready* and *playing* and *played* pages, Team setup (with errors and percent scoring), the Host view (reveal, miss, reveal the rest, shortcuts, final), and the TV page at 1920 px (start, after a reveal, percent, three teams, final with a winner, final with a tie). The answer form was captured fresh, with errors, filled, saved, returning, edited, for an unknown link and for a closed Game. Widths were 320, 375 and 1280 px, the TV 1920 px. axe (wcag2a, wcag2aa, wcag21aa and wcag22aa) ran on every capture, and each capture was checked for horizontal scroll and for elements past the right edge. Trial strings (a shorter landing headline, other TV turn labels) were set in the DOM only and photographed; nothing in the repo changed. The PNGs are kept outside the repo, in `/private/tmp/claude-501/-Users-sondrealfnes-Documents-Molde-G101-alfnes-sarjomaa/258230a0-8f31-4584-b053-8d512f592f5b/scratchpad/imp10/shots/` (152 files). File names are cited below.

Files in scope: `src/lib/i18n/*.ts` (the `en` side, about 420 keys), `src/components/LanguageSwitch.tsx` and its four places (`HostChrome`, `ParticipantChrome`, `src/app/page.tsx`, the log-in and create-account pages), the English side of `src/app/page.tsx`, `src/components/PlayView.tsx` and `HostPlay.tsx`, and `data/question-sets/protoqa-en.json`.

## Scores

| Dimension | Score | Key finding |
|---|---|---|
| Accessibility | 4 | axe found no violation in the WCAG 2.1 AA rule set on any capture. One WCAG 2.2 `target-size` hit appears with the Review "more" menu open at 375 px (N2). `<html lang>` follows the locale and the button carries its own `lang`. |
| Performance | 4 | No new font, no motion, no client data. The switch re-renders the page through a Server Action with `aria-busy`, and the typed draft in the answer form survived it. |
| Theming | 4 | No new tokens. Only dictionary strings and one switch component that reuses existing classes. |
| Responsive | 3 | No horizontal scroll at 320, 375, 1280 or 1920 on any page. But the English "Answering now" wraps to three lines in the TV's active-team tile (M1), the English landing headline takes five lines at both 320 and 1280 px (S2), and two lines leave a one-word last line (S7). |
| English copy integrity | 2 | One string breaks the term map and shows the Host a word the contract says is never shown (M2). Several pairs read as translations (S1, S3, S4, S6, S9), and the question-set labels mix verb forms and contain one mistranslation (S5). |
| **Total** | **17/20** | Good by score, with two must-fix items before the PR and about ten should-fix items, almost all of them one-line dictionary edits. |

Verdict: pass with defects. The switch and the structure are sound: the language button is a real button in every chrome, English text did not overflow anywhere except the TV tile, and no Norwegian leaked into an English page (a scan of text, `aria-label`, `title`, `alt` and `placeholder` on ten pages found none). The English itself is mostly natural and follows the voice rules (sentence case, "you", no exclamation marks). The defects are in the places where the Norwegian sentence was carried over word for word.

## Must

### M1. [P1] "Answering now" does not fit the TV's active-team tile (`src/components/PlayView.tsx:65`, `src/lib/i18n/play.ts:141`)

On the TV at 1920 px the active team's tile is 448 px wide and its label is set at 48 px. "Answering now" needs 358 px and has 334 px, so it wraps to "Answering / now", and the tile grows from 167 px (Norwegian "Svarer nå") to 198 px (`41-tv-start-1920.png`, `53-tv-percent-1920.png`, `65-tv-teams3-en-GB-1920.png` against `65-tv-teams3-nb-NO-1920.png`). The tile is the one element the whole room watches, and in English it changes height each time the turn passes, so the tiles below it jump. The Host view and the landing still have room for it (`40-host-view-1280.png`, `01-landing-1280.png`).

Fix: use a shorter turn label everywhere the string is used. In the DOM, "Up now", "Playing now", "Their turn" and "Current team" all hold the tile at 167 px (`65-tv-trial-up-now-en-1920.png`). "Up now" is the plainest and the shortest: `play.answeringNow` → "Up now", `play.saidTeam` → "{team} is up now.", `landing.stillTurn` → "Up now". The other option is to keep the words and drop the TV label to 40 px, but that changes the TV type scale for one language. Suggested command: `/impeccable adapt`.

### M2. [P1] The gate message shows the Host "answer sets", which the term map says is never shown (`src/lib/i18n/common.ts:7`)

`TOO_FEW_EN` reads "You need at least 3 submitted answer sets before you can close." under the faded close button (`12-collecting-lt3-320.png`). `EXPERIENCE.md` (Voice and Tone, term map) says "Answer set: never shown". "Answer set" is the PRD's own word for one device's whole submission, and a Host who has never read the glossary cannot guess it. The sentence also ends "before you can close" with no object. Next to it, the count reads "30 of 30 answers received" with the sizing Game (`58-sizing-collecting-1280.png`) and "3 answers received" with three people and two Questions. That is three submissions, not three answers, and a Host with 15 Questions will read it as an answer count. The Norwegian "svar mottatt" has the same looseness, but "answers" is more literal in English than "svar" is in Norwegian.

Fix, required part: "You need at least 3 responses before you can stop collecting. That protects everyone's anonymity." Fix, recommended part: change the count labels to match, "responses received" (`collect.ts:165-167`), so the gate and the count use one word. If the group prefers to keep "answers", the gate sentence must still lose "answer sets". "Response" is a one-word addition to the English term map (Answer set → "response" in the UI only); say so in the Epic 10 amendment. Suggested command: `/impeccable clarify`.

## Should

### S1. [P2] "Close answers" reads as closing the answer items, and does not mirror "Start collecting" (`src/lib/i18n/collect.ts:156-158`, `answer.ts:60`, `:96`, `common.ts:79`)

The button, the dialog title and the confirm button all say "Close answers" (`20-collecting-3-1280.png`, `23-close-dialog-320.png`). "Close answers" parses as verb plus object, as if each answer could be closed. The opening pair is "Start collecting answers?" and "Start collecting", so the closing pair should be its mirror. Norwegian has the mirror ("Åpne innsamlingen", "Steng innsamlingen"); the English lost it.

Fix: `collect.closeButton` → "Stop collecting", `collect.closeTitle` → "Stop collecting answers?", `collect.closing` → "Stopping …". "Stop" can sound pausable, but the dialog body says "This can't be undone", which settles it. Then the Participant side follows: `answer.closedBody` → "The host has stopped collecting answers, so nothing can be submitted or changed any more.", `answer.savedBody` → "…until the host stops collecting answers.", `error.COLLECTION_CLOSED` → "This game is no longer collecting answers." The Participant title "Answers are closed" can stay; it is a state, and a state reads fine as "closed". The e2e specs that look up "Close answers" go through the dictionary (`translate("en", …)`), so they follow the edit. Suggested command: `/impeccable clarify`.

### S2. [P2] The English landing headline takes five lines, and the review heading is a comma splice (`src/lib/i18n/landing.ts:71`, `:80`, `src/app/page.tsx:72`)

At 66.56 px in a 487 px column the h1 is five lines and 346 px tall at 1280 px, and five lines (208 px) at 320 px; the Norwegian headline is three lines (208 px at 1280, 125 px at 320). The English hero is left-heavy, with the card on the right and a long gap under the headline (`01-landing-1280.png`, `01-landing-top-320.png`). The headline also says "with questions about", which the lead already says. `landing.headline` → "The party game about your friends" (three lines at both widths in the DOM, 125 px at 320 and 208 px at 1280, `66-landing-hero-trial-short-headline-320.png`, `66-landing-hero-trial-short-headline-1280.png`; six words, within the copy rule of two to eight). The description meta can stay.

The review heading, "The AI groups matching answers, you have the last word", joins two sentences with a comma, and "have the last word" is a different idiom from the Norwegian "siste ord" (it suggests an argument). `landing.reviewHeading` → "The AI groups similar answers, and you have the final say". Suggested command: `/impeccable typeset` for the headline, `/impeccable clarify` for the rest.

### S3. [P2] The status "Played" reads as a past tense, not as a finished state (`src/lib/i18n/games.ts:122`)

The list and the Game page show "Played" next to a Game with final scores (`49-game-played-320.png`, `55-games-list-1280.png`). Norwegian says "Ferdig" (finished), which is the actual state, and the English "Played" can also mean "has been played at least once". `games.statusPlayed` → "Finished". "Playing" stays; "In review" can stay (it is the Host's own review, but the word is common for a state). Suggested command: `/impeccable clarify`.

### S4. [P2] "Create" and "Make" are used for the same act (`src/lib/i18n/collect.ts:111-114`, `games.ts:124`, `landing.ts:105`)

"Create game" and "Create account" use *create*, while the links use *make*: "Make a shared link", "Make links", "Making link …", the heading "Make invite links" and the landing demo's "Make a shared link". Norwegian uses "Lag" for all of them, so the English picked two verbs for one. The clarify rule is one verb and one noun for one concept, and the term map says "no synonyms". Fix: "Create a shared link", "Create links", "Creating link …", "Creating links …", "Create invite links", and `landing.demoShare` the same, since it mirrors the real button. Suggested command: `/impeccable clarify`.

### S5. [P2] The question-set group labels mix verb forms and contain one mistranslation (`data/question-sets/protoqa-en.json`)

I read all 5 sets (25 Questions, 181 labels). Most labels are good. These are not:

- **Third person on the board.** The first Question's labels are in third person singular ("Showers and brushes teeth", "Eats breakfast", "Gets dressed", "Takes keys and locks the door", "Combs hair and checks the mirror", "Says goodbye", "Goes jogging", "Prays"), while the dentist Question's labels are bare verbs ("Open their mouth", "Talk", "Sit and wait"). On the TV and the Host view they are read as the answer to "Name something people usually do …", and an answer is "Shower and brush teeth" (`53-tv-percent-1920.png`, `53-host-percent-320.png`).
- **Mistranslation.** "Furniture and chimney" is the Norwegian "Møbler og peis"; "peis" is a fireplace. → "Furniture and fireplace".
- "Names and age" → "Names and ages". "Cold or hot things" (from "Kulde eller varme") → "Cold or heat". "Family death or emergency" → "Death or crisis in the family". "Friendly and smiling" → "Being friendly and smiling", to match "Being attentive", "Being kind" and "Being polite" in the same Question.
- **Spelling.** The labels use US English ("favorites", "tire", "traveling", "zucchini", "diapers", "soda") like the ProtoQA Question texts ("college", "traveling"), and one label uses UK English ("Bar or cinema"). The Question texts are the dataset's and are credited as adapted, so keep US spelling in the sets and change "cinema" → "movie theater". The interface itself should be one variety (see S10).

The rewrites are listed in "Group label rewrites" below. They are data only: no id, cluster or count changes, so the mirror test in `tests/unit/question-sets.test.ts` still holds. Suggested command: `/impeccable clarify`.

### S6. [P2] The scoring choice reads as a list of nouns (`src/lib/i18n/play.ts:106-109`, `:119`)

The legend "Points" over "Number of people who answered" and "Percent of people who answered" does not say what the choice decides (`36-team-setup-1280.png`). Reader's question: how will points be worked out? "Percent of …" is also the unusual form; "percentage" is the noun. The locked-board error, "This board was locked before percent scoring existed. Choose the number of people who answered.", reads as an apology for the data model. Fix: legend "Points are based on", options "Number of people who answered" and "Percentage of people who answered", help "With percentages, …", and the error "Percentage scoring isn't available for this board, because it was locked before the option existed. Choose the number of people who answered." Suggested command: `/impeccable clarify`.

### S7. [P2] Two lines leave a one-word last line (`src/lib/i18n/answer.ts:72`, `review.ts:209`)

At 320 px the answer form's instruction ends "…comes to mind in Answer" and then "1." alone (`15-answer-form-draft-restored-320.png`, `18-answer-returning-dirty-320.png`). At 1280 the Add answer hint ends "…as if that many people had given" and then "it." alone (`31-review-add-answer-1280.png`). Fix: a no-break space in "Answer 1" in the dictionary (the file already uses ` ` elsewhere), and shorten the hint to "The answer goes on the board as if that many people had given it." The Count field sits directly under it. Suggested command: `/impeccable polish`.

### S8. [P2] The answer form's footnote is clunky (`src/lib/i18n/answer.ts:86`)

"Your draft is saved only on this device. You can view and change the answers you submit only from here." has two "only"s in two sentences, and "from here" is vague (`13-answer-form-fresh-320.png`). → "Your draft stays on this device. After you submit, you can view or change your answers from this device only." It keeps the point 8.7 settled: true for both link kinds.

### S9. [P2] Several landing lines read as translated (`src/lib/i18n/landing.ts:82`, `:84-85`, `:90`, `:124-125`)

- `landing.tvHeading` "You play the board on the TV": "the board" is not defined for a first-time visitor. → "You play the top answers on the TV", which the lead already uses. `landing.tvText` → "The TV shows the question, the board of top answers and the scores. You run the game from your computer, with the answer key, and reveal one slot at a time." ("laptop" narrows the Norwegian "PC-en", and the product's own hint says "your computer".)
- `landing.reviewText`: "put … together", "rename or discard" with no objects. → "A language model can put “wool socks” and “woolly socks” in one group, and the groups are ranked by how many people gave them. Before the board is locked, you can merge groups, move answers, rename groups or discard them."
- `landing.stillTeam1` "Cabin crew" is also the airline word. → "The cabin gang" and "The city crowd" (both 14 characters, the team-name limit), "The cousins" stays.
- `landing.madeIn` "was made in the course IBE160" → "was made as part of the course IBE160".

Suggested command: `/impeccable clarify`.

### S10. [P2] The English mixes British and American forms (`src/lib/i18n/collect.ts:121`, `:123`, `landing.ts:90`, `src/lib/review.ts:135`)

Dates are `en-GB` ("30 November 2026") and the landing says "autumn 2026", but the lock notes say "afterward" and the Review notice list uses `Intl.ListFormat("en")`, which writes "1, 2, …, 14, and 15" with an Oxford comma (`60-sizing-review-1280.png`). The product's audience is Norwegian, for whom British English is the usual. Fix: "afterwards" in both lock notes, and `Intl.ListFormat("en-GB", …)` (a one-token change in code, so the group decides). Suggested command: `/impeccable polish`.

## Nice

### N1. [P3] The switch is a size smaller than the links beside it (`src/components/LanguageSwitch.tsx:16`)

"Norsk" and "English" are set at `text-body-sm` (14 px) between "My games" and "Log out" at 16 px (`06-games-empty-1280.png`, `61-switch-focus-host-chrome-nb-320.png`), and on the log-in page the text sits 12 px inside the right edge of the field above it (`02-login-320.png`) because of `px-3`. That reads as a deliberate quiet control, so it is a nicety: match the nav's size, and use `-mr-3` on the two plain pages if the right edge matters.

### N2. [P3] axe `target-size` with the Review menu open at 375 px (`28-review-more-menu-375.png`)

The 20 px row checkboxes are flagged under WCAG 2.2 (2.5.8). NFR-6 is WCAG 2.1 AA, so it is out of contract, and the default Review state is clean (`25-review-375.png`). The same state in Norwegian is clean, so the open menu lands differently with the English text; I did not chase the cause. A 24 px checkbox hit area would remove it.

### N3. [P3] "Manual" alone on the Review list (`src/lib/i18n/review.ts:135`)

Under each Question in the Review sidebar the tag says "Manual" (`25-review-1280.png`); the Game page says "Questions to group by hand". → "By hand".

### N4. [P3] Small wording polish

See the table: `common.toFrontPage` ("front page" is a newspaper word), `auth.expired` ("without use"), `auth.fillDemo`, `error.NO_GROUPS_ON_BOARD` ("mark the question" does not say as what), `games.setsIntro`, `games.lastChanged`, the "is deleted automatically" lines (future, so "will be"), `play.lostConnection`.

## Checks that passed

- **The language button.** It is a real `<button type="button">` in all five places: the landing header, log in, create account, the Host chrome and the Participant chrome. It names the other language in that language with its own `lang` (`lang="nb"` on "Norsk"), and it measures 62 to 71 px by 44 px. Keyboard: Tab reaches it, Enter and Space toggle, the focus ring is 3 px solid `ink` (`04-switch-focus-landing-nb-375.png`, `61-switch-focus-host-chrome-nb-320.png`), and focus stays on the button after the page re-renders. `<html lang>` flips to `en`, the choice holds on the next page, and "Norsk" turns it back. A draft typed into "Svar 1" in Norwegian was still in "Answer 1" after the switch (`64-participant-after-toggle-375.png`). The TV page has none, as specified, and follows the cookie.
- **Placement in each chrome.** At 1280 the Host chrome is one row: wordmark left, "Norsk", "My games", "Log out" right. At 320 the right-hand row moves under the wordmark as one row of three (`06-games-empty-320.png`), about 44 px taller, with no clipping. The Participant chrome keeps the wordmark left and the switch right at 320 and 375 (`13-answer-form-fresh-320.png`). The landing header keeps the switch beside "Log in" at 320 (`01-landing-top-320.png`).
- **Story 9.2.** The Family Feud line is the lead's first sentence, "Like Family Feud, but the answers come from your own friends.", and the non-affiliation line is the footer's last paragraph, "Toppsvar is not affiliated with Family Feud or Fremantle." Both exist in Norwegian and English, and both are plain statements with no ad wording (`01-landing-1280.png`). The footer is 14 px on `ink-muted`; axe finds no contrast hit.
- **No overflow.** `scrollWidth` equals `clientWidth` on every capture at 320, 375 and 1280, and no visible element passes the right edge (the Stageshow stage is excluded, as in `landing.spec.ts`). Long English strings that were checked: the collecting gate (`12-collecting-lt3-320.png`), the revoke and close dialogs (`21-revoke-dialog-320.png`, `23-close-dialog-320.png`), the Host view's "Reveal the rest without points [U]" (`40-host-view-320.png`), and the 15-Question Review with a 200-character Question (`60-sizing-review-320.png`).
- **axe.** No violation from wcag2a, wcag2aa, wcag21aa or wcag22aa on any page or dialog capture, apart from N2.
- **No Norwegian left over.** A scan of text, `aria-label`, `title`, `alt` and `placeholder` on the landing page, log in, create account, My games, the sets page, a played Game, a playing Game, the Host view, the TV page and an answer form found no Norwegian word. Page titles follow the locale ("Log in – Toppsvar", "Host view – Cabin trip 2026 – Toppsvar", "TV – …", "Page not found – Toppsvar").
- **Error and empty states in English.** Validation ("Enter a valid email address.", "Write at least one answer.", "Give the team a name."), the wrong-password message ("Wrong email or password."), the unknown-link page ("We can't find this link. It may have been mistyped …"), the closed-Game page, and the empty list ("You have no games yet. Name your first one above, for example “Cabin trip 2026”.") all name the problem and the way out, in the voice the contract asks for (`56-login-wrong-320.png`, `19-answer-unknown-link-320.png`, `63-answer-closed-320.png`).
- **Terms I checked and would keep.** "Revoke and replace" (the standard word for a link, and the heading above it is "Replace a lost link"), "Start collecting", "Tied" (the TV's "Tied" and "Winner" sit above the team name and fit), "Miss" (the Norwegian "Bom"; "Strike" would be Family Feud's word and is not needed), "Reveal the rest without points", "Slot", "Board", "Host view" and "TV view", "Team setup", "Questions to group by hand", "Keyboard shortcuts".

Noted, not findings:

- In *collecting* at 320 px "Make links" wraps under "Number of links" with a 27 px gap, because the button reserves the width of its pending label. It is identical in Norwegian (164 px both), so Epic 10 did not cause it (`67-make-links-wrap-collecting-en-320.png`).
- The native Questions select in Review is clipped at 320 px ("Question 1 of 2 – Not reviewed" shows "…Not reviewed"). Norwegian is longer and clips too.
- `landing.description`, the meta description, still says "with questions about your friends"; it is fine as a sentence and need not match the headline.
- The sizing Game's content (Question and label text) is Norwegian by design; it is Host-written data and is not translated.

## Proposed English copy rewrites

Line numbers are the English line in the file. "Priority" follows the findings above.

| Key | Current | Proposed | Why / finding |
|---|---|---|---|
| `error.TOO_FEW_ANSWER_SETS` and `_SHARED` (`TOO_FEW_EN`, `common.ts:7`) | You need at least 3 submitted answer sets before you can close. That protects everyone's anonymity. | You need at least 3 responses before you can stop collecting. That protects everyone's anonymity. | M2, S1 |
| `error.TOO_FEW_ANSWER_SETS` (`common.ts:80`) | Make more links, wait a little, or delete the game. | Create more links, wait a little longer, or delete the game. | S4 |
| `collect.progressShared`, `progressOfOne`, `progressOf` (`collect.ts:165-167`) | answers received / of 1 answer received / of {n} answers received | responses received / of 1 response received / of {n} responses received | M2 |
| `collect.closeButton` (`collect.ts:156`) | Close answers | Stop collecting | S1 |
| `collect.closeTitle` (`collect.ts:157`) | Close answers? | Stop collecting answers? | S1 |
| `collect.closing` (`collect.ts:158`) | Closing … | Stopping … | S1 |
| `answer.closedBody` (`answer.ts:60`) | The host has closed answers, so answers can no longer be submitted or changed. | The host has stopped collecting answers, so nothing can be submitted or changed any more. | S1 |
| `answer.savedBody` (`answer.ts:96`) | You can change them on this device and in this browser until the host closes answers. | You can change them on this device, in this browser, until the host stops collecting answers. | S1 |
| `error.COLLECTION_CLOSED` (`common.ts:79`) | Answers are closed. | This game is no longer collecting answers. | S1 |
| `play.answeringNow` (`play.ts:141`) | Answering now | Up now | M1 |
| `play.saidTeam` (`play.ts:156`) | {team} is answering now. | {team} is up now. | M1 |
| `landing.stillTurn` (`landing.ts:123`) | Answering now | Up now | M1 |
| `landing.headline` (`landing.ts:71`) | The party game with questions about your friends | The party game about your friends | S2 |
| `landing.reviewHeading` (`landing.ts:80`) | The AI groups matching answers, you have the last word | The AI groups similar answers, and you have the final say | S2 |
| `landing.reviewText` (`landing.ts:82`) | A language model can put “wool socks” and “woolly socks” together, and the groups are ranked by how many people gave them. Before the board is locked, you can merge groups, move answers, rename or discard. | A language model can put “wool socks” and “woolly socks” in one group, and the groups are ranked by how many people gave them. Before the board is locked, you can merge groups, move answers, rename groups or discard them. | S9 |
| `landing.tvHeading` (`landing.ts:84`) | You play the board on the TV | You play the top answers on the TV | S9 |
| `landing.tvText` (`landing.ts:85`) | The TV shows the question, the board and the scores. You run the game from your laptop with the answer key and reveal one slot at a time. | The TV shows the question, the board of top answers and the scores. You run the game from your computer, with the answer key, and reveal one slot at a time. | S9 |
| `landing.stillTeam1`, `stillTeam2` (`landing.ts:124-125`) | Cabin crew, City folk | The cabin gang, The city crowd | S9 |
| `landing.madeIn` (`landing.ts:90`) | Toppsvar was made in the course IBE160 at Molde University College, autumn 2026. | Toppsvar was made as part of the course IBE160 at Molde University College, autumn 2026. | S9 |
| `landing.demoShare` (`landing.ts:105`) and `collect.createShared` (`collect.ts:111`) | Make a shared link | Create a shared link | S4 |
| `collect.createLinks`, `creatingShared`, `creatingLinks` (`collect.ts:112-114`) | Make links / Making link … / Making links … | Create links / Creating link … / Creating links … | S4 |
| `games.makeInviteLinks` (`games.ts:124`) | Make invite links | Create invite links | S4 |
| `games.statusPlayed` (`games.ts:122`) | Played | Finished | S3 |
| `play.points` (`play.ts:106`) | Points | Points are based on | S6 |
| `play.scoringPercent` (`play.ts:108`) | Percent of people who answered | Percentage of people who answered | S6 |
| `play.percentHelp` (`play.ts:109`) | With percent, the answers to one question can add up to more than 100%, because each person can give up to five answers. | With percentages, the answers to one question can add up to more than 100%, because each person can give up to five answers. | S6 |
| `play.scoringLocked` (`play.ts:119`) | This board was locked before percent scoring existed. Choose the number of people who answered. | Percentage scoring isn't available for this board, because it was locked before the option existed. Choose the number of people who answered. | S6 |
| `answer.instruction` (`answer.ts:72`) | …comes to mind in Answer 1. | …comes to mind in Answer 1. | S7 |
| `review.addHint` (`review.ts:209`) | The answer goes on the board with the count you type, as if that many people had given it. | The answer goes on the board as if that many people had given it. | S7 |
| `answer.draftHelper` (`answer.ts:86`) | Your draft is saved only on this device. You can view and change the answers you submit only from here. | Your draft stays on this device. After you submit, you can view or change your answers from this device only. | S8 |
| `collect.lockNoteShared`, `lockNotePersonal` (`collect.ts:121`, `:123`) | The questions lock when you make the link and can't be edited afterward. / …when you make the first links and can't be edited afterward. | The questions lock when you create the link, and you can't edit them afterwards. / …when you create the first links, and you can't edit them afterwards. | S4, S10 |
| `review.manual` (`review.ts:135`) | Manual | By hand | N3 |
| `common.toFrontPage` (`common.ts:60`) | Go to the front page | Go to the home page | N4 |
| `error.NO_GROUPS_ON_BOARD` (`common.ts:82`) | At least one group must be on the board before you can mark the question. | Put at least one group on the board before you mark this question as reviewed. | N4 |
| `auth.expired` (`auth.ts:33`) | You were logged out after 14 days without use. Log in again. | You were logged out after 14 days of inactivity. Log in again. | N4 |
| `auth.fillDemo` (`auth.ts:41`) | Fill in the demo user | Fill in the demo account | N4 |
| `answer.linkNotActive` (`answer.ts:103`) | This link isn't an active link in this game. | This link isn't active in this game. | N4 |
| `games.setsIntro` (`games.ts:107`) | A game from a ready-made set is ready right away, with nothing to collect. The answers only show once you play. | A game from a ready-made set is ready right away. There's nothing to collect, and the answers are revealed as you play. | N4 |
| `games.lastChanged` (`games.ts:113`) | Last changed | Last updated | N4 |
| `games.deletedAutomaticallySet`, `deletedAutomaticallyAll`, `play.deletedOn` (`games.ts:154`, `:156`, `play.ts:170`) | The game is deleted automatically on {date}. | The game will be deleted automatically on {date}. (and "…the game and all the answers will be deleted automatically…") | N4 |
| `play.lostConnection` (`play.ts:148`) | Lost the connection. | Connection lost. | N4 |
| `collect.questionsEmpty` (`collect.ts:91`) | …Write the first one, ideally about someone you all know… | …Write the first one, preferably about someone you all know… | N4 |
| `answer.unknownBody` (`answer.ts:63`) | It may have been mistyped or may no longer be valid. | It may have been mistyped, or it may no longer be valid. | N4 |

The English glossary after the edits, for the Voice and Tone amendment: Game, Question, Answer (one typed answer), response (one device's submission, shown only as a count), link (invite links in headings; shared link and personal link), stop collecting, Review, Board, slot, Team, Host view, TV view, the judge, "up now" for the team whose turn it is.

## Group label rewrites (`data/question-sets/protoqa-en.json`)

| Question (set) | Current | Proposed |
|---|---|---|
| Before they leave the house for work (At home) | Showers and brushes teeth | Shower and brush teeth |
| | Eats breakfast | Eat breakfast |
| | Gets dressed | Get dressed |
| | Takes keys and locks the door | Take keys and lock the door |
| | Combs hair and checks the mirror | Comb hair and check the mirror |
| | Says goodbye | Say goodbye |
| | Goes jogging | Go jogging |
| | Prays | Pray |
| Buy for a house, not an apartment (At home) | Furniture and chimney | Furniture and fireplace |
| Remember for a long time (Kids and growing up) | Names and age | Names and ages |
| Reason to wear gloves (Mixed bag) | Cold or hot things | Cold or heat |
| Change their return flight (Work and travel) | Family death or emergency | Death or crisis in the family |
| Good tip for a waiter (Work and travel) | Friendly and smiling | Being friendly and smiling |
| Turn their garage into (At home) | Bar or cinema | Bar or movie theater |

## Recommended order

1. M1: change `play.answeringNow`, `play.saidTeam` and `landing.stillTurn` to "Up now" and look at the TV again at 1920 px with three teams.
2. M2: fix the gate sentence, and the count labels if the group agrees to "responses".
3. S1: "Stop collecting" and the Participant lines that follow it.
4. S2, S9: the headline, the review heading and the other landing lines; look at the hero at 320 and 1280 px.
5. S3, S4, S6: "Finished", "Create" for links, the scoring choice.
6. S5: the label edits in `protoqa-en.json` (data only).
7. S7, S8, S10, N1 to N4 as time allows.

Before editing: `tests/unit/i18n.test.ts` requires that one Norwegian text has one English text. Three pairs share a Norwegian text and must change together: `collect.createShared` with `landing.demoShare` ("Lag felles lenke"), `play.answeringNow` with `landing.stillTurn` ("Svarer nå"), and `games.deletedAutomaticallySet` with `play.deletedOn`. The e2e spec for English reads its texts from the dictionary (`translate("en", …)`), and a search of `tests/` and `src/` outside the dictionary found none of the English strings above written out as a literal (only the comment in `InviteLinkPanel.tsx:126` names "Close answers"). The mirror test for the question sets checks ids and counts, not labels.

## Fixes

None yet. This audit changed nothing in the repo.
