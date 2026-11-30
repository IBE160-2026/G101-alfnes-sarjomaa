---
title: 'Replay fallback on the demo Questions: investigation'
type: 'bugfix'
created: '2026-11-30'
status: 'done'
baseline_revision: '2838db6'
context:
  - '{project-root}/.docs/implementation-artifacts/spec-4-1-judge-boundary-with-replay-and-mock-providers.md'
  - '{project-root}/.docs/implementation-artifacts/spec-4-4-live-judge-through-the-openrouter-provider-prompt-and-ruling-recorder.md'
warnings: []
deferred: []
---

# Replay fallback on the demo Questions

## Problem

An agent taking README screenshots reported that in a demo-mode Game with the demo's three Questions, two Answers without a stored ruling ("Kvikk Lunsj", "Ingenting") made the whole of Question 1 fall back to one Group per Answer, with `grouping_result.fallback_reason = 'ERROR'`. Questions 2 and 3 were grouped. Calling the replay Judge directly with the same items gave the expected partition: the covered clusters plus two uncovered singletons.

The concern: an examiner who runs `npm run demo` and types their own Answers would see a whole Question fall back with an error-looking reason.

## Root cause

The behaviour is by design. The server in the report did not run the replay Judge.

1. **Replay cannot produce `ERROR` for a partly covered Question.** `createReplayJudge().partition` (`src/server/judge/providers/replay.ts:72-112`) only throws when no item is covered (`replay.ts:93-94`, `NO_STORED_RULING` or `NO_KEY`), and those are `JudgeError`s. A partly covered input returns covered clusters plus singletons. `ERROR` comes only from the OpenRouter provider (`src/server/judge/providers/openrouter.ts:102`, `:106`, `:131-140`) or from a non-`JudgeError` exception in `timedPartition` (`src/server/grouping/index.ts:273-277`).
2. **Replay is correct end to end.** The demo Game plus a seventh set with the two Answers was closed in `next dev` and in `next build` + `next start`, both with `JUDGE_PROVIDER=replay` and no key. Question 1 got five Judge Groups and two fallback singletons, with no fallback and nothing caught in `timedPartition`. The same holds through `grouping.run` in the new integration test.
3. **The reporting server ran the live Judge.** Its build log reads `Environments: .env`: it was built and started (`next start` on ports 3601 and 3602, not `npm run demo`) in the main checkout, which has a `.env` file. Next loads `.env` at runtime too. With `OPENROUTER_API_KEY` set and `JUDGE_PROVIDER` unset, `parseEnv` picks `openrouter` (`src/server/env.ts:36-38`).
4. **The live Judge gives exactly the observed rows.** Before a call, the OpenRouter provider serves a stored ruling only when the items are identical (`openrouter.ts:48-64`). That result has `source: "stored"`, which `groupQuestion` records as `replay` (`grouping/index.ts:333-337`). Questions 2 and 3 matched `data/rulings/demo.json` exactly, so they looked like replay. Question 1 had two extra items, so the provider made a live call. The call failed (no network in the agent's sandbox, or a key that does not work), and the provider threw `JudgeError("ERROR", 1)`. A temporary test (not committed) with `createOpenRouterJudge({ apiKey })` and a `fetch` that rejects gave the reported rows: Question 1 `source fallback`, `model_id deepseek/deepseek-v4.1-flash`, `judge_calls 1`, `fallback_reason ERROR`; Questions 2 and 3 `source replay`, `judge_calls 0`.

The one gap left: the database with the reported rows was gone (the screenshot databases `db-a` and `db-b` have no fallback rows), and `.env` was not read. So point 3 rests on the build log and the code path, not on the stored `model_id`. No other path produces `ERROR` with Questions 2 and 3 grouped.

An examiner has no `.env`, and `npm run demo` sets `JUDGE_PROVIDER=replay` before Next starts (`src/cli/demo.ts:11`). Next never overrides a variable that is already set, so the demo always replays, even next to a `.env` with a key.

## Fix

No code change. The Judge boundary (AD-13/14), replay output for fully covered inputs and `npm run judge:eval` are unchanged.

One regression test guards the examiner's case. Proposed README text, not applied, for the section on the Judge after the variable table:

> **Uten nøkkel** bruker dommeren lagrede avgjørelser i `data/rulings/`. Svar som en lagret avgjørelse for samme spørsmål dekker, får sine lagrede grupper, og hvert av de andre svarene blir en egen gruppe. Dekkes ingen svar, blir hvert ulike svar en egen gruppe (`NO_KEY`), og verten slår sammen for hånd. `npm run demo` bruker alltid de lagrede avgjørelsene, også når `.env` har en nøkkel.
>
> **Med nøkkel** (`OPENROUTER_API_KEY` i `.env` eller `.env.local`) grupperer dommeren live under `npm run dev` og `npm start`. Bare et spørsmål med nøyaktig de samme svarene som en lagret avgjørelse hentes derfra. Feiler kallet, for eksempel uten nett eller med en ugyldig nøkkel, faller spørsmålet tilbake til én gruppe per svar med årsaken `ERROR`.

## Tests

- New: `tests/integration/grouping.test.ts`, "the demo Game with two Answers no stored ruling covers is source replay from data/rulings". The demo sets plus `["Kvikk Lunsj", "Ingenting"]` go through `grouping.run` with `createReplayJudge({ hasKey: false })` on the real `data/rulings`. Question 1 is `source replay`, `uncoveredItems 2`, not fallen back, with five Judge Groups and the two Answers as fallback singletons. Questions 2 and 3 are fully covered. It passed before and after: the reported failure did not come from replay.
- Gates: `npx prettier --check .`, `npm run lint`, `npm run typecheck`, `npm run test` (871 passed, 1 skipped), `npm run judge:eval` (unchanged: F1 0.6849, 0.00 calls per Question), `npm run test:e2e`.
