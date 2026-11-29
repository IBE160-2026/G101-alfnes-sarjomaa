---
title: 'Story 8.8: Fill the Game title from a Question set'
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

**Problem:** Testing the pilot on 2026-11-29, the Host chose a ready-made Question set on `/spill` with "Navn på spillet" still empty and had to make up a title before "Lag spill" worked: «hvis navn på spillet er tomt. Så la den autofilles når jeg velger "ferdig sets"».

**Approach:** In `CreateGameForm`, choosing a Question set fills an empty title with the set's name. Text the Host typed is never replaced. Nothing changes on the server: the filled title goes through the same `createFromSetSchema` as a typed one.

## Boundaries & Constraints

**Always:**
- The title is filled only when it is empty after trimming (whitespace counts as empty), or when it still equals the name of the set chosen before (the Host has not touched the filled name), so switching sets does not leave a stale name.
- Choosing "Jeg skriver egne" again leaves the title as it is.
- The filled title is ordinary text in the field: the Host can edit it, and the counter and validation treat it like typed text.
- Bokmål, ponytail `full`, impeccable Operate mode, WCAG 2.1 AA (the field is a plain controlled input; no live announcement is needed, since the value change follows the Host's own choice in the select next to it).

**Never:**
- No server change, no new field, no change to the draft path (FR-2).
- Never replace a title the Host typed.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior |
|----------|--------------|---------------------------|
| Empty title | title "", choose "Hjemme" | title "Hjemme" |
| Whitespace title | title "   ", choose "Hjemme" | title "Hjemme" |
| Switch set, untouched | title "Hjemme" from the fill, choose "Mat og drikke" | title "Mat og drikke" |
| Back to own Questions | title "Mat og drikke", choose "Jeg skriver egne" | title unchanged |
| Typed title | title "Fredag", choose "Hjemme" | title "Fredag" |
| Submit the filled title | title filled "Hjemme", "Lag spill" | Game "Hjemme" in *ready* (FR-33) |

</intent-contract>

## Code Map

- `src/components/CreateGameForm.tsx` -- the select's `onChange` fills the controlled `title` state from the `{id, name}` options the page already passes.
- `tests/e2e/question-sets.spec.ts` -- the FR-33 test cleared an empty title to test a failed submit; it now clears the filled title first. A new test covers the matrix.

## Tasks & Acceptance

**Execution:**
- Code in `CreateGameForm.tsx`; e2e in `tests/e2e/question-sets.spec.ts`.
- Docs: PRD FR-33 consequence (amended 2026-11-29, Story 8.8), EXPERIENCE.md Game list row, epics.md Story 8.8, sprint-status, `tests/TRACE.md`.

**Acceptance Criteria:**
- AC1 (FR-33 · e2e): Given an empty or whitespace-only title, when the Host chooses a set, then the title is the set's name; choosing another set while the name is untouched gives the other set's name.
- AC2 (FR-33 · e2e): Given a title the Host typed, when a set is chosen, then the title is unchanged; choosing "Jeg skriver egne" never changes the title.
- AC3 (FR-33 · e2e): Given a filled title, when the Host presses "Lag spill", then the Game is created in *ready* with that title.

## Design Notes

- **Why also follow an untouched name.** The request names the empty case only. Without the second rule, a Host who picks "Hjemme", then "Mat og drikke", gets a Game called "Hjemme" with other Questions. The rule still never touches text the Host typed: the title equals the previous set's name only if the Host left it, or typed exactly that name.

## Verification

**Commands:**
- `npx prettier --check . && npm run lint && npm run typecheck && npm run test` -- green before the commit.
- `npm run test:e2e` -- green at the end of the branch.

## Spec Change Log

## Auto Run Result

Status: done. One `onChange` in `CreateGameForm.tsx`; the FR-33 e2e test adjusted to the fill and a new e2e test for AC1 to AC3.

## Review fixes

From the three reviews of Stories 8.8 to 8.11 (`reviews/story-8-8-til-8-11-{bmad-code-review,ponytail-review,impeccable-audit}.md`), committed in `5f03688`.

- **ponytail 2, impeccable N4 (title autofill loses its chain after "Jeg skriver egne"):** done in `55874ae`. Verified first: "Hjemme", then "Jeg skriver egne", then "Mat og drikke" left the title "Hjemme", because the previous set was `""`. The title is now compared with the name of any set (`questionSets.some((s) => s.name === title)`), which also removed the `name` helper. The Story 8.8 e2e test adds the detour. A typed title that exactly equals a set's name is replaced on a switch, which the Design Notes already accept for the previous set.
- **bmad 6 (FR ID in the test title):** done in `55874ae`; the e2e title names FR-33.
