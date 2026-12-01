# fase-4-feilrettinger ponytail review

Scope: `git diff origin/main...HEAD` on `fase-4-feilrettinger` at `0e74a3b` (six commits: `17ae4ea`, `0938df9`, `45922c8`, `a71027e`, `118fc5c`, `0e74a3b`). Assumed load: the pilot on Vercel and Neon with one Host and one or two TV windows, plus an examiner running the demo on a laptop. There is no multi-user load to judge. Nothing in the code was changed by this review.

What this change does: It fixes three bugs found after the Stage 1 freeze. (1) A whole Group moved into another Group now keeps the target's label: `review.moveAnswers` passes the target's current label, and `grouping.moveAnswers` saves it as `custom_label` only when the move empties a source Group. (2) The TV page no longer stops polling after 10 minutes without a change. It slows to one re-read per 10 s and goes back to 2 s on a change, focus, becoming visible or a channel message. (3) `devIndicators: false` hides the "N" badge of `next dev`, which `npm run demo` runs. It also amends the PRD (FR-24, FR-27, SM-3), the architecture note AD-17, `tests/TRACE.md`, and adds a PR text. Net: 25 lines of source, 41 lines of e2e test, 20 of integration test, 4 of unit test, and the rest documents.

How I checked. I read the full diff, then `rankedGroups` and `placeOf` in `src/server/review/index.ts`, the whole of `src/server/grouping/index.ts`, `src/lib/ranking.ts`, the move handler in `src/components/ReviewGroups.tsx`, the whole of `src/components/TvBoard.tsx`, `PlayView.tsx`, the Next 16.4.6 config types and runtime, the PRD, the spine, `tests/TRACE.md`, spec 5.3 and 8.10, the README and `tests/manual/checklist.md`.

| Command | Result |
|---|---|
| `npm run typecheck` | clean (exit 0) |
| `npm run lint` | clean (exit 0) |
| `npm run test` | 50 files passed, 873 tests passed, 1 skipped (874) |
| `npx playwright test tests/e2e/tv.spec.ts tests/e2e/review*.spec.ts` | 15 passed (50.5 s), ports 3100 and 3101 |
| the new TV test, `--repeat-each 3 --workers 1` | passed 3 of 3 (about 19.6 s each) |
| `git diff --check origin/main...HEAD` | clean |
| `npx prettier --check` on every changed file | clean |
| `scripts/sync-brief.sh` | `PRD.md` and `product-brief.md` in sync |

I did not run the full e2e suite (the builder ran it: 128 passed).

Checked and found clean:

- **FR-20, partial move.** `grouping.moveAnswers` writes `customLabel` only inside `if (gone.length > 0)` (`src/server/grouping/index.ts:L161-L173`). `gone` holds the sources that have no Answer left. So a move that leaves every source with an Answer does not freeze. The older test at `tests/integration/review.test.ts:L1020` still asserts `custom_label` null on all three Groups after chips of two Groups go into a third, and it passes.
- **FR-20, merge.** `mergeGroups` is untouched, and so are rename, discard, restore, `setCount` and `addGroup`. There is no undo for Review operations, so nothing to break there.
- **FR-20, label read before the write.** `review.moveAnswers` reads `rankedGroups` after `games.lockForMutation` and before `grouping.moveAnswers` (`src/server/review/index.ts:L337-L341`). The label is the one the Host saw, and the Game lock stops a second tab from changing it in between. The `!` on `.find(...)` is safe: `ownedGroup` already proved the target is a non-discarded Group of this Question, and `rankedGroups` returns every Group of the Question.
- **FR-20, target that already has a custom label.** The effective label of such a Group is its custom label, so the write stores the same text. Nothing changes.
- **FR-20, move into a new Group.** `created` is true, so `targetLabel` is undefined, nothing is frozen and the new Group keeps the FR-16 default label. That is what spec 5.3 and the integration test at `L1050-L1075` (`custom_label` null) say.
- **FR-20, other callers.** `grouping.moveAnswers` is called from `review.moveAnswers` and from `tests/integration/grouping.test.ts`. The tests pass no `targetLabel`, so they keep the old behaviour. Nothing else calls it.
- **FR-20, the test fails without the fix.** Before the fix, C ("dina", one key) would take the label "Per" from the two-key "per" answers, so the new test (`review.test.ts:L1867-L1884`, expects "Dina" in the result, in `custom_label` and on the Board) fails. The changed test at `L1864` (null became "Ola") fails the same way.
- **nb and en notice.** The notice `review.movedGroup` uses `m.label`, the label from the server result, and `movingGroup.label` for the source (`ReviewGroups.tsx:L280-L290`). With the fix `m.label` is the target's own label, so «Per» er flyttet til «Per» cannot happen. `src/lib/i18n/review.ts` has the same keys in both languages (`L54` and `L168`), and no text had to change.
- **TV poll, no tight loop.** There is still one `setInterval` at `TV_POLL_MS` (2 s). A tick refreshes only if the page is visible and either the page changed in the last 10 minutes, or the last refresh was at least 10 s ago (`TvBoard.tsx:L56-L67`). So the fastest rate is one refresh per 2 s, as before, and the idle rate is one per 10 s. The code between ticks is two comparisons.
- **TV poll, clean-up.** The effect returns a function that closes the channel, clears the interval, removes both listeners (`focus` on `window`, `visibilitychange` on `document`) and clears the Bom timer (`L71-L76`). `polledAt` is a local `let` inside the effect, so a new effect run starts from zero and nothing leaks between runs. The effect depends on `[gameId, router]`, and `router` is stable.
- **TV poll, wake paths.** A new `version` sets `changedAt` (so a Reveal on the Host view ends the idle phase). `focus`, `visibilitychange` to visible and any channel message call `wake`. A hidden page never refreshes and never wakes, as before. The channel path (`channel.onmessage`, `router.refresh()` on `changed`) is unchanged.
- **TV poll, where it stops by itself.** The final screen "Sluttstilling" is a separate component with no poll (`PlayView.tsx:L108-L146`), so a TV left on the final standings costs nothing. A deleted or expired Game, or a Host session that ended, makes the refresh render not-found or the login page, and the board unmounts, which stops the poll.
- **TV poll, cost of one forgotten visible window.** 10 s means 360 refreshes an hour, about 2,800 queries an hour using the figure in `pr-epic-8-vertsvisning.md` (14,000 an hour at 2 s). Vercel Hobby has 1 million invocations a month, so one window is far below it. It does keep the Neon compute from suspending while the window is open and visible. The pilot DB is deleted when the course ends, the Host session expires after 14 days and a sleeping laptop stops the timer. I judge that acceptable at one Host and one TV, and the spine note says it in plain words.
- **`devIndicators` is valid for Next 16.4.6.** `node_modules/next/dist/server/config-shared.d.ts:L1532` declares `devIndicators?: false | { position }`. `config-schema.js:L650` accepts a union, and `build/define-env.js:L146` sets `process.env.__NEXT_DEV_INDICATOR` to `config.devIndicators !== false`. The setting only exists in dev, so it does not touch `next build` or production. The unit test checks the config value.
- **PRD, spine and TRACE against the code.** FR-24 now describes the TV view and the Host view as the code has them (Story 8.6). The FR-27 consequence says 10 s after 10 minutes and about 2 s again after a change, focus or being shown, which is `TV_IDLE_POLL_MS` and the tick rule above. «Up to about 10 seconds» is right, since a tick comes every 2 s and the limit is `>=` 10 s. The AD-17 note, the limits row (`ARCHITECTURE-SPINE.md:L531`) and the PRD §0 and §11 notes agree with each other. `PRD.md` is in sync. The TRACE line for FR-20 (`L323`, the whole-Group test) and NFR-6 (the `devIndicators` test) match the tests. FR-20 in the PRD already said «Moving every Answer of one Group to another Group keeps the target's label» (`prd.md:L349`), so no PRD change was needed there. The PR text claim «873 passerer (1 hoppet over)» matches my run.
- **The new TV e2e test is stable.** It uses a fake clock and a second browser context so only the poll can move the TV page. The count «exactly one refresh in five 2 s ticks» is exact under a fake clock: the slow rule uses `>=` 10 s, and `fastForward` fires the idle refresh before the counting window starts. It passed 3 of 3 here. Its one weak point is the real 1 s wait per tick (`polled()`), which a very slow CI machine could miss. That was already true of the old test.

## Must fix

None.

## Should fix

1. **The README still says the TV rests after ten minutes** (`README.md:L44-L47`, and `tests/manual/checklist.md:L57`)
   - **What this is:** The README section «TV-en på en annen enhet» says: «TV-en følger trekkene innen et par sekunder, men hviler etter ti minutter uten trekk, til noen klikker i vinduet eller henter det fram igjen.» The manual check T9 expects the same: a TV left waiting more than 10 minutes «does not follow until it is clicked or brought to the front».
   - **Problem:** After this change both lines say the opposite of what the code does. The TV now follows within about 10 s and never rests. The README is what the examiner reads (README and runnability are 10 % of the grade), and it now describes the bug this PR removes. T9 is a recorded pass for the old behaviour (2026-11-30), so a re-run of it would fail on its own wording. The PR text lists what it updated and does not list the README or the checklist.
   - **Fix:** In the README change the end of the sentence to: «TV-en følger trekkene innen et par sekunder. Etter ti minutter uten trekk spør den bare hvert tiende sekund, og den er rask igjen så snart noe skjer eller du klikker i vinduet.» In `checklist.md` T9, change the last clause to «follows within about 10 s, and within about 2 s after the next move», and mark the old pass as covering only the part before the change. Two text edits, no code.
   - **If we skip it:** Nothing breaks. The README documents the old, wrong behaviour, and the next person who runs T9 files a false failure.

2. **The SM-3 change is a product choice, and the PR text does not mention it** (`.docs/planning-artifacts/prds/prd-Toppsvar-2026-10-12/prd.md:L574` and `L702`, `PRD.md:L567`, `prompting/fase-4-implementering/pr/pr-fase-4-feilrettinger.md`)
   - **What this is:** Commit `0e74a3b` adds a sentence to SM-3 saying the weak join between close and lock «is accepted as a documented limit» and that the criterion «applies in full from lock». The audit record says the same window was a fail and that it needs «either a change in the code or a product choice to take the window into the PRD as a documented limit» (Revisjon 2, conclusion). So this commit is that product choice. It also relaxes an acceptance criterion after the freeze.
   - **Problem:** Three things. The other 2026-11-29 and 2026-11-30 amendments say who decided («the product owner decided», «group decision»). This one does not, and I found no note in `.logs` that Sondre chose it (the commit is by Sondre's git identity, written by the AI). The PR text was written in `118fc5c`, before `0e74a3b`, so it still says «tre små feil» and «Ingen nye funksjoner», and its PRD bullet lists FR-24 and FR-27 only. And `CLAUDE.md` says a PR with an open product choice waits for a group member and is not auto-merged. I cannot see from here whether Sondre said yes in chat.
   - **Fix:** If Sondre has said yes, add «the product owner decided» to the SM-3 note (`prd.md:L574` and `L702`, then run `scripts/sync-brief.sh`) and add one bullet for SM-3 to the PR text. If he has not, ask him before the merge. No code is involved.
   - **If we skip it:** The code is fine either way. The risk is a PRD change that weakens a graded criterion, merged without the human decision the repo rules ask for, and a PR text that hides it from the reader.

3. **The PRD cites a section that is not on this branch** (`prd.md:L574`, `PRD.md:L567`)
   - **What this is:** The SM-3 note refers to «`tests/manual/anonymity-audit.md`, «Revisjon 2»». That section is in commit `05baa3e` on the local `main` of the main checkout. `origin/main` (`92ab660`, the base of this PR) does not have it: the file on this branch ends at the 2026-11-30 record (`L53-L58`), and `grep "Revisjon 2"` finds nothing there. Local `main` is two commits ahead of `origin/main` (`05baa3e` and `4ebecfa`).
   - **Problem:** Until those two commits are pushed, the merged PRD points to text nobody can open on GitHub. If the PR merges first, local `main` and `origin/main` have diverged, so Sondre has to rebase before his next push. The two commits touch other files (`tests/manual/anonymity-audit.md`, `refleksjonsrapport.md`), so there is no merge conflict.
   - **Fix:** Push local `main` first (it is a fast-forward of `origin/main`) and then merge this PR, or merge the PR and run `git pull --rebase` on `main` before pushing. Say which in the PR text.
   - **If we skip it:** The PRD has a dead reference for a while, and Sondre has a surprise rebase.

## Nice to have

4. **Spec 5.3 and one code comment still say a move never freezes the label** (`.docs/implementation-artifacts/spec-5-3-move-answers-to-another-group-or-a-new-group.md:L63` and `L209`, `src/components/ReviewGroups.tsx:L264-L265`)
   - **What this is:** Spec 5.3 says «A move does not freeze the target's label; only merge does (AD-11)». The comment above `movingGroup` says «The target keeps its label, as for any move.»
   - **Problem:** Both are now wrong for a move that empties a source. Spec 5.3 is a record of what Story 5.3 decided, so it should not be rewritten, but a reader who finds it will think it is current. Spec 8.10 (`L23`) and the PRD already say the opposite, and the spine's AD-11 (`L223`) says nothing about moves.
   - **Fix:** Add one line to each spec place: «Amended 2026-12-01 (FR-20): a move that empties a source Group freezes the target's label, as a merge does; a partial move still does not.» Change the comment to «A whole-Group move keeps the target's label (it empties the source).» Optionally add the same half-sentence to AD-11 next to the merge line.
   - **If we skip it:** Nothing breaks. A reader of spec 5.3 gets a wrong rule.

5. **The new TV test is traced under FR-24 only** (`tests/TRACE.md:L369`, section FR-27 at `L395`)
   - **What this is:** The test is named «AD-17, FR-27» and the PRD change is in an FR-27 consequence. TRACE lists it in the FR-24 section, and the FR-27 section has no line for the sync or poll tests at all.
   - **Problem:** Someone who follows FR-27 in TRACE to find its proof for the new «10 s» sentence will not find it.
   - **Fix:** Add one line under `## FR-27`: «See `tests/e2e/tv.spec.ts` under FR-24: the idle TV page polls every 10 s and never stops (FR-27 amendment 2026-12-01).»
   - **If we skip it:** Nothing breaks. The trace for one sentence is one hop longer.

Verdict: Ship.

Merge gate for the coordinator: there is no Must and no code defect. Findings 1 to 3 are text. Finding 2 is a repo-rule question, not a code one: if Sondre has not confirmed the SM-3 choice, `CLAUDE.md` says this PR waits for him, so confirm that before an auto-merge. Fix 1 is a two-line change that I would make in the same PR.

Lean: -0 lines possible. The source change is small and every added line is needed (`TV_IDLE_POLL_MS`, `polledAt`, `targetLabel`). Finding 4 and 5 add one line each.

Not checked: I did not see the "N" badge gone in a real `next dev` window (I checked the Next 16.4.6 types and runtime flag, and the unit test). I did not run the full e2e suite (builder: 128 passed). I did not load the pilot to measure Neon compute with a forgotten TV window, and I did not check the figure of 14,000 queries an hour, which comes from the epic 8 PR text. I could not tell whether Sondre approved the SM-3 wording in chat.
