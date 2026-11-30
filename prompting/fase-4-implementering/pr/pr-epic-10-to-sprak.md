# Story 9.2 og epic 10: Family Feud på forsiden, og appen på norsk og engelsk

Sondre ba om to ting 29. november. Først: «Gjerne nevn også ordet "Family Feud" i landing pagen som gjør det enklere for folk å huske spillet.» Deretter: «Kunne du også nå legge til både engelsk og norsk?», for hele appen. PRD-en (§6.3, NFR-7 og FR-33), arkitekturen (språkkonvensjonen og AD-17) og EXPERIENCE.md er endret i samme branch. Spesifikasjonene er `.docs/implementation-artifacts/spec-9-2-mention-family-feud-on-the-landing-page.md` og `spec-10-1-english-and-norwegian.md`.

## Story 9.2: Family Feud på forsiden

- PRD §6.3 sa at ingenting skulle nevne eller etterligne TV-programmet. Den er endret: forsiden kan nevne programmet som en beskrivende sammenligning, men etterligner fortsatt ingenting.
- Første setning i heltens avsnitt er «Som Family Feud, men svarene kommer fra gjengen selv.» («Like Family Feud, but the answers come from your own friends.»). Overskriften og de fire seksjonsoverskriftene er uendret.
- Bunnteksten har fått linjen «Toppsvar har ingen tilknytning til Family Feud eller Fremantle.» («Toppsvar is not affiliated with Family Feud or Fremantle.»). Fremantle eier formatet.
- Navnet står nøyaktig to ganger, som vanlig tekst, og aldri i en tittel, en overskrift eller metabeskrivelsen. Ingen logo, farger, kjenningsmelodi eller faste uttrykk. E2e-testen teller to forekomster på begge språk.

## Epic 10: norsk og engelsk

- **Ingen ny avhengighet.** Hvert område har én fil i `src/lib/i18n/` med norsk og engelsk side om side (`dict({ nb, en })`). Typen krever at hver nøkkel finnes på begge språk, så en manglende engelsk tekst er en typefeil. Plasshold skrives `{navn}`, og flertall er to nøkler.
- **Språket leses ett sted**, `getLocale()` i `src/server/locale.ts`: informasjonskapselen `locale`, ellers engelsk når første språk i `Accept-Language` er engelsk, ellers norsk. Rotoppsettet setter `<html lang>` og gir språket videre til klientkomponentene.
- **Språkknappen** står øverst i verts- og deltakerrammen, på forsiden og på innloggings- og registreringssiden. Den heter «English» på en norsk side og «Norsk» på en engelsk, med sin egen `lang`. Den skriver informasjonskapselen i nettleseren og tegner siden på nytt med `router.refresh()`, så et svar som ikke er sendt ennå, blir stående. TV-siden har ingen knapp: den åpnes i vertens nettleser og følger vertens valg.
- **Feilmeldinger:** tjenestene og skjemaene skriver fortsatt norsk fra ordboka, så testene, loggene og CLI-en er uendret. `toFailure(error, locale)` slår opp den norske teksten og gir meldingen og feltfeilene på seerens språk. Det er en kjent snarvei med en `shortcut:`-kommentar: en melding skrevet rett i koden i stedet for fra ordboka, ville nådd en engelsk seer på norsk.
- **Oversatt:** alt appen skriver selv, også feilmeldinger, sidetitler, `aria-label`, opplesninger, dialoger, demomerknaden, filnavnet på bruksrapporten og landingssidens demo. Datoer er `nb-NO` eller `en-GB`, lister er britiske («1, 2 and 3»).
- **Ikke oversatt:** det verten skriver (titler, spørsmål, gruppenavn, lagnavn), svarene, lagrede avgjørelser, dommerens prompt, demospillets oppdiktede innhold, CLI-en, loggene og URL-ene. Gruppering og avspilling er byte for byte de samme, og brettets rekkefølge bruker fortsatt norsk sortering.
- **Norsk er uendret.** Hele den eksisterende testpakken går uten endrede påstander. `playwright.config.ts` setter `locale: "nb-NO"`, fordi Chromium ellers sender `en-US` og gjør alle sider engelske.

## Engelske spørsmålssett og kreditering

- En vert som lager et spill fra et ferdig sett på engelsk, får ProtoQAs egne engelske spørsmål. `data/question-sets/protoqa-en.json` har bare navnene, spørsmålstekstene og gruppenavnene. Id-er, klynger og tellinger kommer fra den norske fila, så de to kan ikke skli fra hverandre. Spillet kopierer tekstene og beholder språket sitt.
- Fire spørsmål er lett redigert (punktum, apostrof, en skrivefeil og et manglende punktum). Gruppenavnene er skrevet av oss på britisk engelsk, fordi datasettet ikke har navn. `data/protoqa/ATTRIBUTION.md` har fått et eget avsnitt med kilde-id-ene.
- Krediteringen på TV-en følger spillets språk, som leses av spørsmålsteksten: et norsk sett sier «oversatt og tilpasset» (også til en engelsk seer), et engelsk sett bare «adapted».

## Tester

- Enhet: ordbøkene (nøkler, plasshold, områdeprefiks, én engelsk tekst per norsk tekst), `parseLocale`, `localize`, `toFailure` på engelsk med feltfeil, `formatDate` og `fallbackNotice` på engelsk, `setLocaleOf`, og at den engelske settfila har nøyaktig de norske settene, spørsmålene og klyngene.
- Integrasjon: et spill fra et engelsk sett lagrer de engelske tekstene; `createGame` med `locale=en` og tom tittel gir engelsk avvisning; engelsk filnavn på bruksrapporten; TV-krediteringen i begge kombinasjoner.
- E2e (`tests/e2e/i18n.spec.ts`): knappen på forsiden, i vertsrammen og i deltakerrammen, der et usendt svar står igjen uten at siden lastes på nytt; `Accept-Language: en`; og en hel engelsk runde der en vert registrerer seg, lager en felles lenke som tre engelske telefoner svarer på, stenger, går gjennom, låser og avslører på TV-en, med axe og uten sidelengs rulling ved 320 px.

## Review

Rapportene ligger i `.docs/implementation-artifacts/reviews/epic-10-{bmad-code-review,ponytail-review,impeccable-audit}.md`, slik de var før rettingene. Begge spesifikasjonene har seksjonen «Review fixes» med utfall og commit per funn.

- **`bmad-code-review`:** 0 høy, 2 medium og 6 lave. Alle er rettet. Testene for engelske avvisninger og filnavnet, avsnittet om den engelske fila i ATTRIBUTION.md, krediteringen som følger spillets språk (uten ny kolonne), språkknappen som ikke lenger kan kaste siden til feilsiden, testene av knappen i begge rammer, og `epics.md` og README i takt med spesifikasjonen. Funn 7 (innhold som ikke er oversatt, får sidens `lang`) er valgt løst som en kjent grense i EXPERIENCE.md og en `shortcut:`-kommentar. Funn 4 gjaldt historikken: commit 2 til 8 kompilerte ikke, fordi `NETWORK` ble fjernet før den siste brukeren var gjort om. Branchen er rebaset før første push, så hver commit nå består `npm run typecheck`, og sluttresultatet er identisk.
- **`ponytail-review`:** «Ship», uten «must». Rettet: knappen skriver informasjonskapselen selv og `locale-actions.ts` er slettet, demoen på forsiden bruker de ekte nøklene i stedet for 13 kopier, død kode er fjernet, språket er et påkrevd argument så kompilatoren finner et glemt kall, den engelske settfila er krympet fra 1 092 til 320 linjer, og små testgjentakelser er borte. Å flytte tre gjentatte tekster til `common.*` er ikke gjort, fordi enhetstesten holder dem sammen.
- **`impeccable` audit:** 17/20, med to «must». «Answering now» ble brutt over to linjer på TV-en og er nå «Up now». Stengeporten viste «answer sets», som termkartet sier aldri skal vises, og sier nå «responses». Alle «should» er rettet: «Stop collecting», kortere overskrift på forsiden, «Finished», «Create» overalt, poengvalget, gruppenavnene, fotnoten, landingssidelinjene og britisk engelsk. N2 (`target-size` med menyen åpen) er avvist, fordi WCAG 2.2 ligger utenfor NFR-6, som er WCAG 2.1 AA.

## Ingen migreringer

Ingen skjemaendring og ingen ny miljøvariabel. Språket ligger bare i en informasjonskapsel og blir aldri lagret i databasen eller i en logglinje.

## Åpen beslutning: standardspråket

I dag får en enhet uten valg engelsk når nettleserens første språk er engelsk, ellers norsk. En nordmann med engelsk nettleser får altså engelsk til hen trykker «Norsk». Det er ikke bestemt om standarden heller skal være norsk for alle. Regelen ligger ett sted, `parseLocale` i `src/lib/i18n/index.ts`, så endringen er én linje.

## Sjekker

Lint, format og typecheck er rene, også på hver enkelt commit. `npm run test`: 870 passerer (1 hoppet over). `npm run test:e2e`: 128 passerer.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
