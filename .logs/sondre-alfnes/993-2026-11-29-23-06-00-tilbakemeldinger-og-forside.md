# Tilbakemeldinger fra testingen og ny forside

## 2026-11-29 kl. 23:06 — Sondre Alfnes

### Oppgave
Sondre testet piloten og ba om fire endringer: navnet på spillet skal fylles ut fra et ferdig sett, en egen side for å lese de ferdige settene, at verten skal kunne flytte en enkeltsvar-gruppe (et upassende ord for «svart» kunne bare forkastes), legge til egne svar og tall, og velge poeng som antall eller prosent. I tillegg ba han om en ny forside laget med skillene Stageshow, Impeccable, Taste og Hallmark, at skillene skulle inn i repoet, og at forsiden ikke skulle vise innlogging for en vert som allerede er logget inn. Han godkjente push, PR, migrering og merge («ja til alt»).

### Plan
- Avklarte to valg med Sondre: verten kan både legge til nye svar og endre antall, og prosent regnes av dem som svarte på spørsmålet.
- Story 8.8–8.11 på branchen `epic-8-tilbakemeldinger` og story 9.1 på `epic-9-landingsside`, bygget samtidig i hver sin worktree med ulike porter for e2e.
- Tre gjennomganger per branch (bmad-code-review, ponytail-review, impeccable-audit), én runde med rettinger, PR, CI og merge.
- Tidligere i økten: story 8.7 (felles lenke) ble migrert, merget som PR #22 og røyktestet. Se [felles-lenke](994-2026-11-29-04-38-58-felles-lenke.md).

### Resultat
- **PR #22 (story 8.7)** merget 19:36 UTC etter migrering 0016 på Neon. Innsending var nede i rundt 40 sekunder. Røyktesten med tre nettlesere på én felles lenke ga «3 svar mottatt».
- **PR #24 (story 8.8–8.11)** merget som `a803610`. Migrering 0017 og 0018 legger bare til kolonner (`answer_group.extra`, `game.scoring`, `board_slot.respondents`) og ble kjørt på Neon før merge, uten nedetid. Røyktest på piloten: navnet fylles ut, `/spill/sett` viser settene, og svarlista i vertsvisningen og TV-en viser «43 %» i prosentmodus.
- **PR #23 (story 9.1)** merget som `2aebda9` etter at `main` ble flettet inn. Ny forside med en Stageshow-demo av Toppsvars egen flyt. Som innlogget viser forsiden «Gå til mine spill» tre steder og ingen «Logg inn». CLS er 0 på 320–560 px (var 0,16–0,27).
- **Skillene:** Stageshow (`benjitaylor/skills` `299140f`, MIT) og Hallmark (`Nutlope/hallmark` `04977e1`, MIT, med `sloplint.mjs`) er vendret inn uten hooks og nedlastinger, og trimmet. Impeccable er oppdatert til 4.12. Taste var uendret upstream. `CLAUDE.md` beskriver når de brukes.
- **Ustabil test rettet:** «a Game deleted while its first calls run» i `tests/integration/grouping.test.ts` hadde et kappløp i selve testen (`7762a00`), som feilet Postgres-jobben på begge PR-ene.
- CI var grønn på alle tre PR-ene før merge. Siste lokale kjøring: 856 tester bestått, 1 hoppet over.

### Åpne punkter
- Gjennomgangsverktøyene i 8.10 (flytt hel gruppe, legg til svar, endre antall) er ikke røyktestet på piloten, bare i e2e.
- Brett som ble låst på piloten før migrering 0018, kan bare spilles med antall, ikke prosent.
- «Festspillet» eller «selskapsspill» på forsiden og i README: gruppa bestemmer.
- Forsiden mangler favicon, og to små designpunkter fra impeccable-gjennomgangen (N4, N8) er ikke gjort.
- Worktreen `.claude/worktrees/agent-a7fdabd8cea38c286` er låst av agentprosessen og ble ikke fjernet.

## 2026-11-30 kl. 01:10 — Sondre Alfnes

### Oppgave
Sondre ba om engelsk og norsk i hele appen, og om at forsiden skulle nevne «Family Feud» så folk husker spillet. Senere ba han om at PR-en skulle merges automatisk hvis ponytail-review godkjente den.

### Plan
- Story 9.2 (Family Feud som sammenligning på forsiden, med en linje om at Toppsvar ikke har noen tilknytning, og PRD §6.3 endret) og epic 10 (engelsk og norsk) på branchen `epic-10-to-sprak`.
- Tre gjennomganger (bmad-code-review, ponytail-review, impeccable-audit med vekt på engelsk tekst), én runde med rettinger, og historikken skrevet om lokalt så hver commit bygger.
- En ny ponytail-review på den endelige koden før merge, som Sondre ba om.

### Resultat
- **PR #25** merget som `2838db6` og ute på piloten. Røyktest: norsk nettleser gir `lang="nb"` og «Festspillet med spørsmål om gjengen», knappen «English» bytter til «The party game about your friends», engelsk nettleser gir engelsk, og ingen feil fra serveren.
- Ordbøker skrevet selv i `src/lib/i18n/` (rundt 405 nøkler per språk) med `getT()` og `useT()`. Språket velges med en knapp som skriver en cookie i nettleseren, ellers brukes nettleserens språk. Engelske ProtoQA-sett er merget inn når de lastes, og `ATTRIBUTION.md` er oppdatert.
- Siste kjøringer: `npm run test` 870 bestått og 1 hoppet over, e2e 128 av 128, CI grønn. Den andre ponytail-gjennomgangen sa «Ship» uten noe som må eller bør rettes.
- Ny fast regel lagret i minnet: en PR merges automatisk når en ny ponytail-review sier «Ship» uten Must-funn og CI er grønn.

### Åpne punkter
- Standardspråket er nettleserens språk. Sondre har ikke valgt mellom det og «alltid norsk». Det er én linje i `parseLocale`.
- Den engelske teksten bør leses av et menneske, særlig forsiden og ord som «Stop collecting» og «Up now».
