# fase-4-docker ponytail review

Scope: `git diff origin/main...HEAD` on `fase-4-docker`. The first pass below covers four commits (`dcb45f3`, `35a8f91`, `a45c804`, `bed27cf`). Two commits landed afterwards (`c315ac0`, `92f6cba`); the **Re-review** section at the end covers the final HEAD `92f6cba` and gives the final verdict. Assumed load: one person (the examiner or a group member) running one container on a laptop, built from the zip or a clone. There is no server load to judge. Nothing in the code was changed.

What this change does: It adds a `Dockerfile` (`node:22-slim`, user `node`, `npm ci`, `CMD ["npm", "run", "demo"]`), a `.dockerignore`, and a `docker-compose.yml` with one service. The container runs the same no-key demo as `npm run demo`: `next dev`, embedded PGlite and stored rulings, so there is no database container. It also adds a «Med Docker» section to `README.md` and a PR text. No application code changed. Net: 62 lines of config and README, plus the PR text.

How I checked. I read the full diff, `src/cli/demo.ts`, `src/server/env.ts`, `src/server/db/client.ts`, `package.json`, `.env.example`, `.gitignore`, `.prettierignore`, `scripts/make-zip.sh` and `.github/workflows/ci.yml`. I ran the commands below. I did not build or run Docker images, as agreed.

| Command | Result |
|---|---|
| `npm run typecheck` | clean (exit 0) |
| `npm run lint` | clean |
| `npx prettier --check .` | All matched files use Prettier code style (this includes `docker-compose.yml`) |
| `docker compose config -q` | valid, exit 0 |
| `git diff --check origin/main...HEAD` | clean |

Checked and found clean:

- **No secret can enter the image from the repo root.** `.dockerignore` has `.env*` then `!.env.example`, so `.env`, `.env.local` and `.env.production` stay out and only the example file goes in. `.data`, `.git` (in a worktree `.git` is a file, and the same pattern matches it), `.claude/worktrees` and `.idea` are listed. The Dockerfile has no `ENV` or `ARG`. The README passes the key with `docker run -e` at run time, so it is not in any image layer. Gap in finding 2.
- **Layer order is right.** `package.json` and `package-lock.json` are copied first, then `npm ci`, then the source. Changing source does not redo `npm ci`. `node_modules` is in `.dockerignore`, so the copy of the source cannot overwrite the installed one. `npm ci` installs the dev dependencies on purpose: `tsx` and `next dev` are dev dependencies and the demo needs both.
- **Write access is right.** `WORKDIR /app` creates the folder as root, so `RUN chown node:node /app` runs before `USER node`. Without it, `.data/demo` and `.next` could not be created. The demo deletes and rebuilds `.data/demo` on every start (`src/cli/demo.ts:L20-25`), which matches the README claim that the demo data is fresh at each start.
- **Port and links are consistent.** `demo.ts:L13` sets `APP_BASE_URL` from `process.env.PORT || 3000`, and `demo.ts:L37` starts Next with `env.PORT`. So `-e PORT=4000 -p 4000:4000` gives links on 4000, as the README says. Compose sets no `PORT`, so 3000 and `3000:3000` agree. `next dev` listens on all interfaces by default, so the host can reach it. The builder's `curl` from the host (200 on `/`, `/logg-inn`, `/api/health`) agrees.
- **README commands match the code.** `OPENROUTER_API_KEY` is the name in `.env.example` and `src/server/env.ts`. `npm run demo` forces `JUDGE_PROVIDER=replay` (`demo.ts:L11`), so «Demoen bruker alltid de lagrede avgjørelsene» is true even when a key is given. `npm run dev` in the container starts empty: `DATABASE_URL` defaults to `pglite://.data/local` and PGlite migrates on open (`src/server/db/client.ts:L60`, `L88`). The key then turns on the live judge because `JUDGE_PROVIDER` defaults to `openrouter` when a key is set (`env.ts:L36-38`). The demo login in the README is `DEMO_HOST` from `src/lib/demo.ts`.
- **Compose is valid and small.** `docker compose config -q` passes. `init: true` runs a small init process as PID 1 so `Ctrl+C` and `docker compose down` stop the Node chain fast (the PR text says 1 s).
- **Both CPU types install.** `package-lock.json` has the `linux-x64-gnu` and `linux-arm64-gnu` entries for the Next compiler, `esbuild`, Tailwind `oxide` and `lightningcss`. The builder ran on Apple Silicon. CI runs the same lockfile on x64 Debian-family `ubuntu-latest` with Node 22, so an x64 examiner should get a working install.
- **The zip is not broken.** `scripts/make-zip.sh` uses `git archive HEAD`. I listed the archive: `Dockerfile`, `.dockerignore` and `docker-compose.yml` are in it. The only `.env*` file in it is `.env.example`. There is no `.gitattributes`, so nothing is export-ignored. Built from the zip there is no `.git` folder, which `.dockerignore` handles. `.data` and `.next` are not in the zip, so they are not copied.
- **Prettier covers the YAML.** It formats `docker-compose.yml` by default and passes. `Dockerfile` and `.dockerignore` are not covered by Prettier, which is normal.
- **CI is not affected.** `ci.yml` does not build Docker and does not format-check anything new.

## Must fix

None.

## Should fix

1. **The Docker section swallows the rest of «Utvikling»** (`README.md:L324`, content up to `README.md:L425`)
   - **What this is:** The new `### Med Docker` heading sits in the middle of `## Utvikling`, right after the quickstart and the `npm audit` note. The next heading in the file is `## Dokumentasjon` at `L426`.
   - **Problem:** Everything between them now reads as part of «Med Docker»: «Appen kjører uten noen nøkkel» (`L350`), the environment variable table, the key and no-key judge text, the key scripts, the tests, CI, and «Database og migrasjoner». That is about 75 lines of general developer text under a Docker heading. A reader scanning the outline (or GitHub's table of contents) looks for tests or environment variables under «Utvikling» and finds them under Docker. README is 10 % of the grade. The PR text also says the section is «etter hurtigstarten», which stays roughly true only if the section stays there.
   - **Fix:** Move the block `L324-L349` (from `### Med Docker` to the `docker run ... npm run dev` line) to just before `## Dokumentasjon`. It then closes `## Utvikling`. Change one phrase in `prompting/fase-4-implementering/pr/pr-fase-4-docker.md` («etter hurtigstarten» to «sist i Utvikling»). Optional: add one line after the quickstart, «Har du bare Docker: se Med Docker.», so it is still easy to find.
   - **If we skip it:** Nothing breaks. The README outline is wrong, and an examiner who reads the headings sees tests and CI filed under Docker.

2. **`.dockerignore` is thinner than `.gitignore`, so more than the app goes into the image** (`.dockerignore:L1-L16`)
   - **What this is:** The ignore file lists the root caches and secrets, but not the large project folders the app never reads. In the worktree they are `.claude` 15.2 MB, `docs-assets` 3.9 MB, `.docs` 3.2 MB, `tests` 1.2 MB, `_bmad` 0.2 MB, `prompting`, `wiki` and `.logs` (about 24 MB in total). `COPY . .` puts all of it in the image and in every build context.
   - **Problem:** Two concrete cases. First, `.gitignore:L52` ignores `.claude/settings.local.json`, so it is not in the zip, but it is not in `.dockerignore`, so on a developer's machine a Docker build bakes it into an image layer. That file can hold allow rules with pasted tokens. It is not in the main checkout today (I listed `.claude/`: only `skills/` and `worktrees/`), so nothing leaks now. Second, Docker matches patterns only at the root unless they start with `**/`, while `.gitignore` matches at any depth. `.env*` does not match `sub/.env.local`, and `node_modules` or `.DS_Store` in a subfolder are also copied. None of these exist today. The image is local and never pushed, so the risk is low, but «no secret can enter the image» is only true by luck of what is on disk.
   - **Fix:** Add `.claude`, `.docs`, `docs-assets`, `_bmad`, `.logs`, `prompting`, `wiki` and `tests`, and write the env line as `**/.env*` with `!.env.example` kept (the app does not read any of them at runtime; I grepped `src`, `next.config.ts` and the tsconfigs: the only `.claude` hit is a comment). Then drop `.claude/worktrees` (covered by `.claude`). About 9 lines added, 1 removed. Keep `data/` (stored rulings) and `drizzle/` (migrations): the demo reads both.
   - **If we skip it:** The build copies about 24 MB it does not need (small next to the 1.5 GB image), and a local `.claude/settings.local.json` or a nested `.env` would ship inside the image.

## Nice to have

3. **`next dev` in the container sends telemetry** (`Dockerfile:L11-L13`)
   - **What this is:** CI sets `NEXT_TELEMETRY_DISABLED: 1` in `.github/workflows/ci.yml` for every job. The Dockerfile does not.
   - **Problem:** Inside a container no `CI` variable is set, so each fresh container prints the Next telemetry notice and sends anonymous usage events to Vercel. The README sells the demo as needing no key and no account, and the project guards guest privacy. This telemetry has no guest data, but it is an outbound call the README does not mention. The same is true for `npm run demo` on the host today, so this is not new.
   - **Fix:** Add `ENV NEXT_TELEMETRY_DISABLED=1` before `CMD`. One line.
   - **If we skip it:** Nothing breaks. One quiet outbound ping per container start.

4. **The demo is published on every network interface** (`docker-compose.yml:L6`)
   - **What this is:** `ports: ["3000:3000"]` publishes the dev server on all host interfaces, and `DEMO_MODE` shows the demo login on `/logg-inn`.
   - **Problem:** Someone on the same Wi-Fi can open the host's IP on port 3000 and log in as the demo host. The data is made up, and `npm run demo` on the host has the same exposure (`next dev` binds all interfaces), so this is not worse than before. Links use `localhost`, so another device cannot use them as a guest anyway.
   - **Fix:** `ports: ["127.0.0.1:3000:3000"]`, and the same in the README `docker run` lines. Optional.
   - **If we skip it:** Nothing breaks. A fake demo account is reachable from the local network while the container runs.

First-pass verdict (at `bed27cf`): Ship.

Lean: no lines to cut. The change is config and docs, and findings 2 and 3 add lines on purpose (about +10).

Not checked: No image was built or run (agreed). So I did not run `docker run` without `--init` and `Ctrl+C` (compose, with `init: true`, was run by the builder: `down` in 1 s), an amd64 image run (only the lockfile entries and the x64 CI install), a Windows host, the `-e OPENROUTER_API_KEY` live call (needs a key), and the first-request compile time of `next dev` in the container.

## Re-review at final HEAD `92f6cba`

Scope: `git diff origin/main...HEAD` on `fase-4-docker` at `92f6cba` (six commits). New since the first pass: `c315ac0` (README cost paragraph, five lines) and `92f6cba` (fixes for findings 1 to 4). Same assumed load as above. Nothing in the code was changed by this review.

What changed since the first pass: `README.md` got the headings `### Nøkler og dommeren` (`L350`) and `### Tester` (`L404`) after the Docker section. `.dockerignore` now also excludes `.claude`, `.docs`, `docs-assets`, `_bmad`, `prompting`, `wiki`, `.logs`, `tests`, `**/.env*` (with `!.env.example` kept) and `*.tsbuildinfo`. The Dockerfile has `ENV NEXT_TELEMETRY_DISABLED=1`. Compose publishes `127.0.0.1:3000:3000`.

| Command at `92f6cba` | Result |
|---|---|
| `npm run typecheck` | clean |
| `npm run lint` | clean |
| `npx prettier --check .` | clean |
| `docker compose config -q` | valid |
| `git diff --check origin/main...HEAD` | clean |

I did not build or run Docker. The coordinator reports a rebuild and run after `92f6cba`: `/`, `/logg-inn` and `/api/health` give 200, no error lines, `down` takes 1 s.

**The cost paragraph (`README.md:L383-L387`, commit `c315ac0`) matches its sources.**

- **Model and prices.** `deepseek/deepseek-v4.1-flash` is the default in `.env.example:L16` and `src/server/env.ts:L10`, and the model in `delivery-notes.md` §«Grouping cost and time». USD 0.05 per million tokens in and USD 0.20 out are the same figures as in that section. I did not check them against OpenRouter's live price list (no network use).
- **Normal game.** 30 Answer sets and 15 Questions give «rundt USD 0,004»: the table says about USD 0.004. My own sum agrees: 15 calls × (2.8K × 0.05 + 0.6K × 0.20) per million is about USD 0.0039.
- **Largest game.** 50 links and 20 Questions give «rundt USD 0,008»: the table says about USD 0.008. 20 calls × (4.2K × 0.05 + 1.0K × 0.20) per million is about USD 0.0082. «Høyst det dobbelte om kall må gjentas» matches the worst case of USD 0.016 (40 calls).
- **The caps are real.** `src/lib/limits.ts` has `INVITE_LINKS_MAX = 50` (`L26`), `QUESTIONS_MAX = 20` (`L22`), `ANSWER_SETS_MAX = 50` (`L28`) and `ANSWERS_PER_QUESTION_MAX = 5` (`L47`). The 5 answers per Question is the assumption behind the 250 items per Question in the delivery notes, and the README paragraph leaves it out. It is the cap, so «det største spillet appen tillater» holds.
- **«Under 5 øre»** is the author's own conversion and is not in the delivery notes. USD 0.004 is under 5 øre while USD 1 costs less than NOK 12.5. It holds at any rate seen in recent years.
- **«Estimater fra tokentellingen, ikke en faktura»** is the same caveat the delivery notes make for their token figures. Nothing in the paragraph contradicts the measured fallback above about 120 to 180 distinct items: a fallback costs about USD 0.0006 per Question, which is inside the stated worst case.

**Excluding `tests/`, `.docs` and the other folders cannot break `npm run demo` or `npm run dev` in the container.**

- **Runtime reads.** The only paths the app reads at run time are `drizzle/` (`src/server/db/migrate.ts:L6`), `data/rulings` (`src/server/judge/providers/replay.ts:L63`, `openrouter.ts:L30`) and `.data/` (created or deleted by the app). `drizzle/` and `data/` are not excluded. `next.config.ts` names only `./data/rulings/**`. A grep of `src`, `next.config.ts`, `drizzle.config.ts`, `postcss.config.mjs` and `tsconfig.cli.json` for `tests/`, `.docs`, `.claude`, `wiki`, `_bmad`, `prompting`, `docs-assets` and `.logs` finds one hit: a comment in `src/app/globals.css:L3`. No file in `src` imports from `tests/`, `scripts/` or `.docs`.
- **`tsconfig.json`.** `include` lists `"tests"` (`L28`). A missing folder in `include` is not an error for `tsc`, and `next dev` does not type-check. `tsx --tsconfig tsconfig.cli.json` (the demo) reads only `compilerOptions` (`paths`) from a config that extends it, so `include` is not used.
- **Other configs.** `vitest.config.ts` and `playwright.config.ts` only matter for `npm run test` and `npm run test:e2e`, which the README does not offer inside Docker. `eslint.config.mjs` lists `.docs/`, `wiki/` and the others as ignored, so it also does not need them, and the container does not run lint.
- **`.dockerignore` matching.** `**/.env*` matches at any depth, and the later `!.env.example` puts the root example file back. The last matching line wins in Docker, so the order is right. `.env.example` is the only `.env*` file in the zip. The `*.tsbuildinfo` line is root-only, which is where the one file lives.

Status of the first-pass findings:

- **1 (README outline): fixed.** The two new headings close «Med Docker». The `<details>` block «Database og migrasjoner» and the CI paragraph now sit under `### Tester`, which is acceptable: the block has its own summary line.
- **2 (`.dockerignore`): fixed.** Nothing the app needs was cut (see above).
- **3 (telemetry): fixed** by `Dockerfile:L12`.
- **4 (LAN exposure): fixed for Compose.** See new finding 2 for the `docker run` lines.

### Must fix

None.

### Should fix

None.

### Nice to have

5. **The cost paragraph cuts a sentence from its antecedent** (`README.md:L383-L388`)
   - **What this is:** Under «Med nøkkel», the new paragraph sits between «grupperer dommeren live ... (målinger).» and «Bare et spørsmål med nøyaktig de samme svarene som en lagret avgjørelse hentes derfra.»
   - **Problem:** «Derfra» means the stored rulings from the «Uten nøkkel» paragraph. Now it follows «Tallene er estimater fra tokentellingen, ikke en faktura», so a reader can take «derfra» to mean the token count. The sentence about the stored ruling is also about a live run that falls back, so it belongs next to the `ERROR` sentence that follows it.
   - **Fix:** Move `L383-L387` (from «Det koster lite» to «ikke en faktura») to after the `ERROR` sentence at `L390`, just before «En nøkkel eksportert i skallet». No lines added.
   - **If we skip it:** Nothing breaks. One sentence is a little harder to follow.

6. **`docker run` lines still publish on all interfaces** (`README.md:L342`, `L346`, `L348`)
   - **What this is:** Compose now binds `127.0.0.1:3000:3000`, but the three `docker run` examples still use `-p 3000:3000` and `-p 4000:4000`.
   - **Problem:** The same demo login is reachable from the local network on the `docker run` path, and the two README paths behave differently without saying so. Same exposure as `npm run demo` on the host, so not new.
   - **Fix:** Use `-p 127.0.0.1:3000:3000` (and `127.0.0.1:4000:4000`) in the three lines, or leave it and accept the difference.
   - **If we skip it:** Nothing breaks. A fake demo account is reachable from the local network while a `docker run` container runs.

Final verdict at `92f6cba`: Ship. No Must, no Should. Findings 5 and 6 are optional.

Lean: no lines to cut. Finding 5 is a move, not an add.

Not checked: No image was built or run by me. I rely on the coordinator's run for the final HEAD. Also not checked: `docker run` without `--init` and `Ctrl+C`, an amd64 image run, a Windows host, the live-key call, the OpenRouter price list, and the first-request compile time of `next dev` in the container.

## Etter re-review

Nice 5 er tatt etter gjennomgangen: kostnadsavsnittet er flyttet til etter `ERROR`-setningen, slik at «derfra» igjen viser til de lagrede avgjørelsene, og forutsetningen «opptil 5 svar per spørsmål» står i teksten. Bare tekst i README er flyttet; ingen kode eller Docker-fil er endret. Nice 6 (`docker run` på alle grensesnitt) er latt stå, fordi det er det samme som `npm run demo` på vertsmaskinen.
