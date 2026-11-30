---
title: 'Story 9.2: Mention Family Feud on the landing page'
type: 'feature'
created: '2026-11-29'
status: 'review'
baseline_revision: 'a1701d1'
context:
  - '{project-root}/.docs/planning-artifacts/prds/prd-Toppsvar-2026-10-12/prd.md'
  - '{project-root}/.docs/implementation-artifacts/spec-9-1-landing-page.md'
warnings:
  - 'Amends PRD §6.3 and replaces the "never names the TV show" half of Story 9.1 AC7.'
deferred: []
---

<intent-contract>

## Intent

**Problem:** The product owner asked on 2026-11-29: «Gjerne nevn også ordet "Family Feud" i landing pagen som gjør det enklere for folk å huske spillet.» PRD §6.3 said that nothing names or imitates the television show, and the Story 9.1 e2e test asserted that `/` never contains "Family Feud".

**Approach:** Amend §6.3 so the landing page may name the show as a descriptive comparison, with a non-affiliation line in the footer, and still imitate nothing. Put the comparison in the hero's lead paragraph, before the existing sentence, so the headline and the four section headings (asserted by Story 9.1) stay as they are. Done together with Epic 10, so the comparison and the footer line exist in both languages.

## Story

As a visitor,
I want the landing page to compare Toppsvar with Family Feud,
So that I can place the game at once and remember it afterwards.

## Boundaries & Constraints

**Always:**
- The name is used as a comparison, nominatively, in running text: once in the hero, once in the footer's non-affiliation line.
- The comparison says something true about the product: the Answers come from the group itself, not from a survey of strangers.
- No eyebrow or label above the headline (impeccable craft floor); no new heading.

**Never:**
- No logo, show colours or styling, theme music, catchphrases ("Survey says!" and the like) or a board that looks like the show's.
- No mention elsewhere in the app, in page titles or in the meta description.

## Acceptance Criteria

**AC1 (e2e)** **Given** a visitor **When** they open `/` **Then** the hero's first paragraph begins «Som Family Feud, men svarene kommer fra gjengen selv.», the footer says «Toppsvar har ingen tilknytning til Family Feud eller Fremantle.», and the name appears exactly twice on the page. In English: "Like Family Feud, but the answers come from your own friends." and "Toppsvar is not affiliated with Family Feud or Fremantle."

**AC2 (PRD §6.3)** The headline, the section headings and the stills are unchanged, and nothing imitates the show.

**AC3 (e2e)** The Story 9.1 checks still hold: axe at 375 and 1280 px, no horizontal scroll at 320, 375, 1440 and 1920 px.

</intent-contract>

## Code Map

- `src/lib/i18n/landing.ts`: `landing.comparison` and `landing.notAffiliated`, nb and en.
- `src/app/page.tsx`: the comparison before `landing.lead` in the hero paragraph; a second footer paragraph.
- `tests/e2e/landing.spec.ts`: the AC7 assertion of Story 9.1 now checks two mentions, in the hero and the footer.
- PRD §6.3, the introduction and §11: dated amendment ("Amended 2026-11-29, Story 9.2"); `PRD.md` regenerated with `scripts/sync-brief.sh`.

## Design

The comparison is the first sentence of the lead, so it reads as part of the pitch rather than a tagline:

> Festspillet med spørsmål om gjengen
> Som Family Feud, men svarene kommer fra gjengen selv. Opptil 50 svarer anonymt på mobilen, og dere spiller topplista på TV-en.

The footer gets the non-affiliation line under the course credit, in the footer's muted small text. Fremantle is named because it owns the format; the line is a plain fact, not legal boilerplate.

## Verification

- `npx playwright test tests/e2e/landing.spec.ts` (run in the full e2e pass at the end of Epic 10).
- README needed no change: it already calls Toppsvar «et Family Feud-aktig festspill», and it has no §6.3 statement.

## Spec Change Log

- 2026-11-29: created and implemented on `epic-10-to-sprak`, together with Story 10.1.
- 2026-11-30: Review fixes added.

## Review fixes

The Epic 10 reviews (`.docs/implementation-artifacts/reviews/epic-10-*.md`, committed in `eb38440`) also covered this story. The full table is in `spec-10-1-english-and-norwegian.md`; these rows touch Story 9.2:

| Finding | Outcome | Commit |
|---|---|---|
| bmad 6: the English landing page's "exactly twice" is not pinned | Done: `tests/e2e/i18n.spec.ts` counts two mentions of Family Feud on the English page | `b5c0b5f` |
| impeccable S2: the English headline takes five lines, and the review heading is a comma splice | Done: "The party game about your friends" and "The AI groups similar answers, and you have the final say". The Norwegian headline and headings, which AC2 pins, are unchanged; the English ones were new in Epic 10 | `f717421` |
| impeccable S9: landing lines that read as translated | Done in English only | `f717421` |

The comparison and the non-affiliation line were found correct by all three reviews: the name appears twice, as plain text, and in no title, heading or meta description.
