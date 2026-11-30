# fase-4-trim-stageshow ponytail review

Scope: `git diff origin/main...HEAD` on `fase-4-trim-stageshow` (two commits, `7a82fdd` and `1e10840`). Context: finding 7 of `ponytail-audit-2026-11-30.md`, which says about 680 lines of the copied Stageshow kit are never used. Assumed load: the landing page `/` seen by a visitor, the examiner and CI, plus the live pilot on Vercel. The kit only draws the demo in the browser, so there is no server or database load to judge. Nothing in the code was changed.

What this change does: It deletes the parts of the Stageshow kit copy in `src/components/stageshow/` that the landing page never uses: `clock.ts` (the film clock), the lock screen and notification banner in `phone.tsx` and `phone.css`, `startSlope` in `ease.ts`, the `window.__stageshow` film hook in `stage.tsx`, and some unused classes and keyframes in `stage.css`. `stage.tsx` now calls `requestAnimationFrame` and `cancelAnimationFrame` directly, and `speed` and `theme` are plain props. It also adds a sentence to the stageshow `VENDORED.md` and a PR text. Net: 38 lines added, 721 removed.

How I checked. I read the full diff and the original `clock.ts`. I grepped `src/` and `tests/` for every removed export, class and keyframe, including class names built from strings, and the whole repo for `__stageshow` and `installVirtualClock`. I ran the three commands below.

| Command | Result |
|---|---|
| `npm run typecheck` | clean (exit 0) |
| `npm run lint` | clean |
| `npm run test` | 50 files passed, 871 passed, 1 skipped (872). The PR text says the same |
| `npx playwright test tests/e2e/landing.spec.ts` (ports 3100 and 3101) | 14 passed in 25.2 s: the 11 landing tests plus the 3 smoke tests the project depends on |

Checked and found clean:

- **Every removed export has no caller.** `LockScreen`, `Notification`, `WALLPAPER`, `NotificationProps`, `LockScreenProps`, `startSlope`, `clock`, `installVirtualClock` and `ClockControl` are not named anywhere in `src/` or `tests/`. The only files that import from the kit are `src/app/page.tsx`, `src/components/landing/FlowDemo.tsx` and `src/components/landing/Stills.tsx`. They use `Stage`, `StageBox`, `Phone` and `StillContext`, which are all still there. `phone.tsx` still exports `Phone`, and its `wallpaper` and `dark` props still work.
- **Every removed class has no user.** `ss-fade*`, `ss-recede` (and its `data-receded`), `ss-glass`, `ss-window`, `ss-popover`, `ss-keep-mono`, `ss-spin`, `ss-fade-in`, `ss-lock*`, `ss-notification*` and `ss-banner-in` appear nowhere in `src/`, `tests/`, `src/app` or `public/`. None is built from a string: the only template-built `ss-` names left are `ss-phone`, `ss-fit` and `--ss-phone-band-N`, which are kept. The `ss-` names used outside the kit are `ss-stage`, `ss-fit` and `ss-phone__status`, all kept. `ss-banner-in` was only used by the notification rule that was removed with it.
- **The rAF swap is the same code path.** The old `clock.layoutRaf` returned `clock.recording?.requestLayoutFrame(fn) ?? requestAnimationFrame(fn)`, and `clock.recording` read `window.__stageshow?.clock`. Nothing in the repo sets `window.__stageshow`: `installVirtualClock` was defined but never imported or called, `film.mjs` is not vendored, and the Playwright specs use `page.clock`, not this. So `recording` was always `null` and `layoutRaf` was always `requestAnimationFrame(fn)`. `cancelLayoutRaf` was `cancelAnimationFrame(id)` the same way. All five call sites in `stage.tsx` (`remeasure`, its cleanup, and the two-frame settle with its cleanup) are replaced one for one. No other kit file used `clock`. `act.ts` already calls `requestAnimationFrame` and `performance.now` directly.
- **`speed` and `theme` give the same values.** The old code computed `speed = speedProp / (film.slow ?? 1)` and `theme = film.theme ?? themeProp`. With no `window.__stageshow`, that is `speedProp / 1` and `themeProp`. The defaults (`speed = 1`, `theme = "light"`) are kept. Server and client rendered the same `{}` before, so there is no hydration change.
- **Pause and reduced motion are untouched.** `reduced-motion.ts` and `StillContext` are not in the diff. The `data-still` and `data-offscreen` rules in `stage.css` are still there and the file's braces balance. The landing spec's tests for the still poster under reduced motion, the pause and play button (WCAG 2.2.2), and the second pass from an empty draft all pass.
- **The CSS removal is clean.** `phone.css` lost one block at the end of the file (`@@ -384,200`) and still closes its `@layer`. Braces balance in `phone.css` and `stage.css`. The glass-theme `backdrop-filter` rule only targeted `ss-window`, `ss-popover` and `ss-glass`, which nothing renders, so no element on the page loses a blur. The landing page passes no `theme` prop, so it never used the glass theme.
- **Licence headers are kept.** All 15 remaining kit source and CSS files start with the `From Stageshow ... MIT ... See LICENSE.` line, and `LICENSE` stays in the folder. `clock.ts` was deleted whole, so no header is lost. The reference copy in `.claude/skills/stageshow/kit/` is untouched, and `VENDORED.md` says what was taken out.
- **The PR text is accurate.** Line counts match (305 for `clock.ts`; 129 plus 196 for the phone parts), and 871 passed and 1 skipped matches my run. It says 28 tests pass for `landing.spec.ts` and `visual-foundation.spec.ts`: `--list` shows 28 tests in those two files plus the smoke spec. I ran only the landing spec, so I did not re-run `visual-foundation.spec.ts` itself.
- **The branch merges cleanly.** The branch forked from `61056e8` and `origin/main` is seven commits ahead (docs, reflection report, audit). None of them touch `src/components/stageshow`, `src/components/landing`, `src/app/page.tsx`, the landing spec or the stageshow skill. `git merge-tree` reports no conflict. The audit file named in the PR text and in `VENDORED.md` is on `origin/main`, not on this branch, so the link works after the merge. `git diff --check` is clean.
- **Finding 7 of the audit is fully covered.** Its list (lock screen, notification, `WALLPAPER`, film clock, `__stageshow`, `startSlope`, fade, recede and glass classes) is all removed. The PR also removes `ss-keep-mono`, `ss-spin` and `ss-fade-in`, which I also found unused.

## Must fix

None.

## Should fix

None.

## Nice to have

1. **Two comments still describe code that is gone** (`src/components/stageshow/phone.css:L2-L3`; `src/components/stageshow/stage.css:L290-L292`)
   - **What this is:** The header of `phone.css` still says it holds "the status bar, the lock screen and notification banners". The comment above the glass theme in `stage.css` still says "Give your own panels the class ss-glass to frost them too."
   - **Problem:** Both lock screen and `ss-glass` were removed by this change. A reader who greps for them finds nothing, and the glass comment promises a blur that no kit class gives any more. The landing page does not use the glass theme, so nothing breaks.
   - **Fix:** Drop "the lock screen and notification banners" from the `phone.css` header, and delete the last sentence of the glass comment (and "Panels blur what's behind them" with it, or keep the theme and say it has translucent colours only).
   - **If we skip it:** Nothing breaks. Two comments that point at removed code.

2. **`useLayoutEffect` is imported in `phone.tsx` and never used** (`src/components/stageshow/phone.tsx:L8`)
   - **What this is:** The import line names `useLayoutEffect`, and the file has no other use of it.
   - **Problem:** This was already so before the change (`origin/main` has the same single match, so it is not caused by this branch). The lint rule `@typescript-eslint/no-unused-vars` is switched off in `eslint.config.mjs`, so lint does not report it. The change already edits this file, so it is a cheap moment to drop it.
   - **Fix:** Delete the line.
   - **If we skip it:** Nothing breaks. One dead import in a file the examiner reads.

Verdict: Ship.

Lean: -3 lines possible (the lock screen words in one header, the glass sentence, one import).

Not checked: `tests/e2e/visual-foundation.spec.ts` (its count of 28 is only confirmed with `--list`, not run), the full e2e suite (not asked), the live Vercel build, and the `sloplint` result on the landing files (the PR text says it is unchanged; the diff touches no landing file, but I did not run it).
