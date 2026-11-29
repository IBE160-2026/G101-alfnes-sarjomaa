---
title: 'Story 8.9: Read the ready-made Question sets'
type: 'feature'
created: '2026-11-29'
status: 'done'
baseline_revision: '341bfd5'
review_loop_iteration: 0
followup_review_recommended: false
context:
  - '{project-root}/.docs/implementation-artifacts/epic-8-context.md'
  - '{project-root}/.docs/implementation-artifacts/spec-8-1-play-a-ready-made-question-set.md'
warnings: []
deferred: []
---

<intent-contract>

## Intent

**Problem:** On `/spill` a ready-made Question set is only a name in a select, so the Host chooses blind: «Lag en egen side for å se ferdig sets sånn at man kan lese på spørsmålene før også.»

**Approach:** A new Host page, `/spill/sett` ("Ferdige sett"), lists every set with its name and all its Questions, and the FR-33 credit. Each set has a "Lag spill" button that creates a Game from it through the existing `createGame` action, with the set's name as the title. The create form on `/spill` links to the page under the set select.

## Boundaries & Constraints

**Always:**
- Behind login, like every `/spill` page: the `/spill` layout and the page both call `auth.requireHost()` (AD-5).
- Only the Questions. No Group label or Count is shown or sent, since they are the Board and showing them spoils play.
- The credit `QUESTION_SET_CREDIT` sits under the intro, since the page shows translated ProtoQA material (CC BY 4.0, FR-33).
- "Lag spill" posts `title = set name` and `questionSet = set id` to `createGame`, which validates both with `createFromSetSchema` and redirects to the new Game in *ready*. A failure shows as a danger Notice under that set's button and takes focus (`useFormAction`).
- Breadcrumb `Mine spill › Ferdige sett`, page title "Ferdige sett", `h1` "Ferdige sett", one `h2` per set, each set a labelled region; the button's accessible name names the set ("Lag spill med «Hjemme»"). WCAG 2.1 AA, axe clean, 360 px without horizontal scroll.
- Bokmål, ponytail `full`, impeccable Operate mode.

**Never:**
- No new server entry point, table or data file. No per-set route.
- No answers, Counts or source ids on the page.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|--------------|---------------------------|----------------|
| Open from the form | logged-in Host clicks "Les spørsmålene i settene" | `/spill/sett` with the five sets and their 25 Questions | — |
| Logged out | GET `/spill/sett` | redirect to `/logg-inn` | — |
| Create | "Lag spill med «Hjemme»" | Game "Hjemme" in *ready*, redirect to it | INTERNAL or no network: Notice under the button, focus on it |

</intent-contract>

## Code Map

- `src/app/spill/sett/page.tsx` -- the page; a static segment, so it wins over `/spill/[id]`.
- `src/components/CreateFromSet.tsx` -- a one-button form per set on `useFormAction(createGame)`, with hidden `title` and `questionSet`.
- `src/components/CreateGameForm.tsx` -- the link "Les spørsmålene i settene" under the set select.
- `src/lib/question-sets.ts` -- `QUESTION_SETS` and `QUESTION_SET_CREDIT`, read on the server only; the page renders the Questions, so the Groups never reach the client.
- `tests/e2e/question-sets.spec.ts` -- the new test.

## Tasks & Acceptance

**Execution:**
- Page, component, link; e2e with axe and screenshots at 360 and 1280 px.
- Docs: PRD FR-33 (amended 2026-11-29, Story 8.9), EXPERIENCE.md Information Architecture row and Game list row, epics.md Story 8.9, sprint-status, `tests/TRACE.md`, README flow.

**Acceptance Criteria:**
- AC1 (FR-33 · e2e): Given a logged-in Host on `/spill`, when they follow "Les spørsmålene i settene", then `/spill/sett` shows every set as a region named by the set, with exactly its Questions as list items, and the credit.
- AC2 (FR-33 · e2e): Given the set page, then no Count of a set's Board is shown and the lists hold only Questions; axe finds no serious violation.
- AC3 (FR-33 · e2e): Given the set page, when the Host presses "Lag spill med «Hjemme»", then the Game page of a new Game "Hjemme" in *ready* with five Questions opens.

## Design Notes

- **Why the action, not a link with a query.** Reusing `createGame` keeps one create path with its validation and redirect; a link that pre-filled `/spill` would need a second step and more code.
- **Why no text scan for labels in the e2e test.** A set name ("Mat og drikke") and a word in the intro are also labels in the data, so a substring scan fails on correct output. The test asserts that each set's list holds exactly its Questions instead.
- **Layout.** Each set is a section with a top rule, the name and a secondary "Lag spill" on one line, and the numbered Questions under it. The button is secondary, since the page has several and none is the page's single primary action.

## Verification

**Commands:**
- `npx prettier --check . && npm run lint && npm run typecheck && npm run test` -- green before the commit.
- `npm run test:e2e` -- green at the end of the branch. Screenshots at 360 and 1280 px were inspected.

## Spec Change Log

## Auto Run Result

Status: done. New page and component, a link on the create form, one e2e test.

## Review fixes

From the three reviews of Stories 8.8 to 8.11 (`reviews/story-8-8-til-8-11-{bmad-code-review,ponytail-review,impeccable-audit}.md`), committed in `5f03688`.

- **bmad 4, ponytail 5a (no test for `/spill/sett` logged out):** done in `55874ae`. The e2e test opens `/spill/sett` before registering and expects `/logg-inn`.
- **bmad 4 (the "no Board content" check is thin):** done in `55874ae`. Each set's region must also have no element whose whole text is a Question's first Group label (a set name, such as "Mat og drikke", is skipped, since the heading carries it).
- **impeccable N3 (the button's position depends on the set name and jumps on failure):** done in `55874ae`. "Lag spill" now sits after each Question list, so the Host reads, then acts, and the button and its Notice sit in the same place for every set and state. Checked in the 360 px screenshot.
- **bmad 6 (FR ID in the test title):** done in `55874ae`.
