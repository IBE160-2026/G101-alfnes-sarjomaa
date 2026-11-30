# Undersøkelse: replay faller tilbake på demospørsmålene

En agent som tok skjermbilder til README-en, rapporterte at et demospill med de tre demospørsmålene og to svar uten lagret avgjørelse («Kvikk Lunsj», «Ingenting») fikk hele spørsmål 1 til å falle tilbake til én gruppe per svar, med årsaken `ERROR`. Spørsmål 2 og 3 ble gruppert. Bekymringen var at en sensor som kjører `npm run demo` og skriver egne svar, ville se det samme. Spesifikasjonen er `.docs/implementation-artifacts/spec-fiks-replay-fallback.md`.

## Hva vi fant
- **Oppførselen er tilsiktet, og serveren i rapporten brukte ikke replay.** Byggeloggen sier `Environments: .env`. Den ble bygget og startet med `next start` i hovedmappa, som har en `.env`. Med `OPENROUTER_API_KEY` der og uten `JUDGE_PROVIDER` velger appen den live dommeren.
- **Den live dommeren gir nøyaktig radene i rapporten.** Den henter en lagret avgjørelse bare når svarene er helt like, og det lagres som `source replay`. Spørsmål 2 og 3 traff `data/rulings/demo.json` nøyaktig og så derfor ut som replay. Spørsmål 1 hadde to svar til, så det ble et live kall, som feilet (uten nett i agentens sandkasse eller med en nøkkel som ikke virker). En midlertidig test med en `fetch` som feiler, ga `fallback`, `judge_calls 1` og `ERROR` for spørsmål 1 og `replay` for de to andre.
- **Replay kan ikke gi `ERROR` for et delvis dekket spørsmål.** Den kaster bare når ingen svar er dekket, og da med `NO_KEY` eller `NO_STORED_RULING`. Demospillet med de to svarene ble stengt både i `next dev` og i `next build` + `next start` med replay og uten nøkkel. Spørsmål 1 fikk fem dommergrupper og to enkeltgrupper, uten tilbakefall.
- **Sensor rammes ikke.** `npm run demo` setter `JUDGE_PROVIDER=replay` før Next starter, og Next overskriver aldri en variabel som allerede er satt. Demoen bruker derfor alltid de lagrede avgjørelsene, også ved siden av en `.env` med nøkkel.
- **Forbehold:** databasen med de rapporterte radene fantes ikke lenger, og `.env` ble ikke lest. Konklusjonen hviler på byggeloggen og kodestien. Ingen annen vei gir `ERROR` mens spørsmål 2 og 3 blir gruppert.

## Hva er endret
- **Ingen kodeendring.** Dommergrensen (AD-13/14), replay for helt dekkede spørsmål og `npm run judge:eval` er uendret.
- **Én regresjonstest** i `tests/integration/grouping.test.ts`: demosettene pluss «Kvikk Lunsj» og «Ingenting» går gjennom `grouping.run` med replay mot den ekte `data/rulings`. Spørsmål 1 blir `source replay` med to udekkede svar som egne fallback-grupper, og spørsmål 2 og 3 er helt dekket. Testen besto også før, fordi feilen ikke kom fra replay.
- **Forslag til README-tekst** står i spesifikasjonen, men er ikke lagt inn. Den sier at svar som en lagret avgjørelse dekker, får sine grupper også i egne spill, at `npm run demo` alltid bruker lagrede avgjørelser, og at et live kall som feiler, gir én gruppe per svar med årsaken `ERROR`. I dag sier README-en at hvert svar i egne spill blir en egen gruppe uten nøkkel, og det stemmer bare når ingen svar er dekket.

## Review
Ikke kjørt. Endringen er én test og to dokumenter.

## Sjekker
Prettier, lint og typecheck er rene. `npm run test`: 871 passerer (1 hoppet over). `npm run judge:eval` er uendret: F1 0,6849 og 0,00 kall per spørsmål. `npm run test:e2e`: 128 passerer.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
