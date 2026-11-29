# Story 8.7: Felles lenke for en gruppechat

Sondre testet piloten 29. november ved å sende én invitasjonslenke til en gruppechat: «poenget er at jeg sender samme link til en gruppechat. dette funker ikke nå». Én lenke ga ett svarsett, så den som sendte inn sist, overskrev alle de andre. PRD-en (FR-5 til FR-9), arkitekturen (AD-7, AD-8) og EXPERIENCE.md er endret i samme branch. Spesifikasjonen er `.docs/implementation-artifacts/spec-8-7-shared-invite-link-for-a-group-chat.md`.

## Hva er endret
- **«Lag felles lenke»** gir én lenke til hele gruppechatten. Hver enhet som svarer gjennom den, får sitt eget svarsett og kan åpne og endre bare det. Verten som åpner lenken selv, ser et tomt skjema. Personlige lenker virker som før.
- **Maks 50 svarsett per spill**, over alle lenker. Det 51. får «Spillet tar ikke imot flere svar. Si fra til den som delte lenken.», og verten ser den samme setningen under tallet.
- **Fremdriften** viser «K svar mottatt» uten «av N» når spillet har en aktiv felles lenke. Under tre står det fortsatt «færre enn 3».
- **Tilbaketrekking** av en felles lenke sletter alle svarsettene som kom gjennom den, og gir en ny felles lenke. Advarselen er lik for alle lenker og oppgir aldri noe tall.
- **Lukking** er uendret. Hvert svarsett får sin egen bidragsyternøkkel per spørsmål, og ingen lenke eller hash blir igjen.
- **Skjema:** `invite_link.shared`, `submission.id` og en unik indeks på `(token_hash, edit_secret_hash)` i migrering `0016`. `collection.submit` oppdaterer først og setter inn bare når ingenting ble oppdatert, under låsen på spillraden.

## Design
- I utkast er «Lag felles lenke» primærknappen, med én setning over. «Personlige lenker sender du til én og én.» står rett over «Antall lenker» og den sekundære «Lag lenker». I innsamlingen er begge sekundære, så «Steng innsamlingen» er den ene primærknappen.
- Listen som vises én gang, bruker entall når den har én lenke («Kopier lenken nå», «Jeg har kopiert lenken»), og sier «Del lenken bare med gruppa. Alle som har den, kan svare.» for en felles lenke.
- Etter en felles lenke går fokus tilbake til «Lag felles lenke». Med en felles lenke ber stengeporten verten dele lenken med flere.
- Fotnoten under svarskjemaet er sann for begge typer lenker: «Utkastet lagres bare på denne enheten. Svarene du sender, kan du bare se og endre herfra.»
- Kjent grense: på en felles lenke hindres dobbeltsvar per enhet, ikke per person. README og PRD §1.1 sier det.

## Utrulling: migrer og merge rett etter hverandre
Migrering `0016` fjerner primærnøkkelen på `submission.token_hash`. Koden som kjører nå, trenger den nøkkelen, og den nye koden trenger de nye kolonnene. Derfor finnes det ingen trygg rekkefølge: mellom migreringen og den nye utrullingen feiler hver innsending på piloten (Postgres-feil 42P10), og ny kode mot gammelt skjema feiler også. Velg et tidspunkt da ingen svarer.

1. Kjør `npm run db:migrate` mot Neon med verdien fra `DATABASE_URL_UNPOOLED` som `DATABASE_URL`, slik «How to migrate the pilot» i `tests/manual/checklist.md` beskriver (les den inn uten ekko, og sjekk at `echo ${DATABASE_URL%%:*}` gir `postgres` eller `postgresql`).
2. Merge denne PR-en med en gang. Vercel ruller ut `main` automatisk.
3. Sjekk piloten så snart utrullingen er ferdig: lag en felles lenke, send inn fra to nettlesere og se at tallet øker.

Går noe galt etter merge, må det rettes framover. En revert hjelper ikke, fordi migreringen ikke har noen vei tilbake, og gammel kode feiler så snart en felles lenke har to svarsett.

## Review
Rapportene ligger i `.docs/implementation-artifacts/reviews/story-8-7-*.md`, med «Fixes» nederst. Spesifikasjonen har seksjonen «Review fixes». Ingen funn ble avvist.
- **`bmad-code-review`:** «Approve» etter en beslutning om utrullingen og en retting, 0 høy, 2 medium og 7 lave. Rettet: redigeringshemmeligheten holdes nå på siden når nettleseren blokkerer lagring (ellers la hver ny innsending til et sett), to lenkeknapper kan ikke lenger lage lenker samtidig, og fokus etter en felles lenke. Nye tester: samtidige innsendinger med `Promise.all`, en mislykket felles lenke, tilbaketrekking av en felles lenke i nettleseren. Meldingen ved grensen oppgir ikke lenger noe tall. Utrullingsmerknaden i spesifikasjonen hadde feil rekkefølge og er rettet. Funn 9 (grensemeldingen testet i skjemaet) er utsatt, slik rapporten anbefaler.
- **`ponytail-review`:** «Ship». Samme dobbeltklikkfeil som over. Tilbaketrekkingen bruker nå `delete … returning`, og tre testblokker som gjentok andre tester, er fjernet. En ny runde på den endelige koden, før PR-en ble åpnet, ga også «Ship», uten «must». Det ene funnet var at samtidighetstesten for felles lenke sendte med to ulike hemmeligheter, og da gir to sett riktig svar også uten lås. Testen sender nå to ganger samtidig fra samme enhet og venter ett sett.
- **`impeccable` audit:** 18/20, med én «must» (samme dobbeltklikkfeil) og fire «should». Alle er rettet: fotnoten, grensemeldingen med en vei videre, beskjed til verten ved 50, én primærknapp per tilstand, entall for én lenke, setningen om personlige lenker flyttet, fokus og stengeporten.

## Sjekker
Lint, format og typecheck er rene. `npm run test`: 844 passerer (1 hoppet over). Integrasjonstestene mot Postgres 17, som CI-jobben: 489 passerer (5 hoppet over). Der kjører de nye samtidighetstestene samtidig. Testene for personlig lenke og for grensen feilet uten låsen, og testen for felles lenke ble endret etter den kjøringen, så den kjøres første gang mot Postgres i CI. `npm run test:e2e`: 108 passerer. `npx drizzle-kit check` er ren.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
