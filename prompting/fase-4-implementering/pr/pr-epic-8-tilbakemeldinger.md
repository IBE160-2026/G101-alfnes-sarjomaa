# Story 8.8–8.11: Tilbakemeldinger fra pilottesten

Sondre testet piloten 29. november og kom med fire ønsker. Hver av dem er blitt én story. PRD-en (FR-19 til FR-25 og FR-33), arkitekturen (AD-10, AD-11, AD-15 og AD-16), EXPERIENCE.md og epics.md er endret i samme branch. Spesifikasjonene ligger i `.docs/implementation-artifacts/spec-8-8-*` til `spec-8-11-*`.

Tilbakemeldingene, ordrett:

- «hvis navn på spillet er tomt. Så la den autofilles når jeg velger "ferdig sets"» (8.8)
- «Lag en egen side for å se ferdig sets sånn at man kan lese på spørsmålene før også.» (8.9)
- En deltaker skrev et upassende ord for svart, og dommeren la det i en egen gruppe på plass 3. «Men kunne ikke flytte den, bare slette den.» Verten ville også kunne «legge til tall, svaralternativ osv selv». (8.10)
- «La det også være mulig for spill lager for å velge om poeng deles som "poeng stemt" eller "% antall"» (8.11)

## Hva er endret
- **8.8: Navnet fylles ut fra settet.** Velger verten et ferdig sett mens «Navn på spillet» er tomt, får spillet settets navn. Bytter verten sett uten å ha rørt navnet, følger navnet med, også etter en tur innom «Jeg skriver egne». Tekst verten har skrevet selv, blir aldri byttet ut. Ingen endring på serveren.
- **8.9: Egen side for de ferdige settene.** `/spill/sett` («Ferdige sett») viser hvert sett med alle spørsmålene og kreditering til ProtoQA, og har en «Lag spill»-knapp under hver liste. Siden krever innlogging og sender bare spørsmålene, aldri gruppene eller antallene. Skjemaet på `/spill` lenker dit med «Les spørsmålene i settene».
- **8.10: Mer kontroll i gjennomgangen.**
  - Med én gruppe valgt kan verten flytte hele gruppen inn i en annen med «Flytt til gruppe». Målgruppen beholder navnet sitt, og den tomme gruppen forsvinner. Det var dette som manglet i pilotens tilfelle.
  - «Legg til svar» under brettet lager en gruppe med et navn og et antall verten skriver, uten svar fra deltakerne.
  - «Endre antall» i gruppemenyen setter antallet på en gruppe, med «Lagre» og «Avbryt» og hjelpelinja «Svarene gir N personer.».
  - Et antall verten har satt eller lagt til, vises som «N (justert av deg)» i gjennomgangen. TV-en og vertsvisningen viser bare tallet.
  - Antallet er nå «ulike bidragsyternøkler + `answer_group.extra`». Rangeringen, streken, låsen og spillet bruker det. Sammenslåing legger sammen justeringene, og en flyttet hel gruppe tar justeringen med seg. Ingen gruppe kommer under 1.
  - `extra` er ett tall på gruppen og er ikke knyttet til noe svar, svarsett eller noen nøkkel, så anonymiteten (FR-11 til FR-13) holder.
- **8.11: Poeng som antall eller prosent.** Lagoppsettet har valget «Poeng» med «Antall som svarte» (standard, som før) og «Prosent av dem som svarte». Med prosent er en gruppe verdt round(100 × antall ÷ antall svarsett på spørsmålet), høyst 100. Låsen lagrer antall svarsett på hver `board_slot`, og `review.getBoard` regner ut verdien, så fasiten, avsløringen, poengsummen og angre følger med. TV-en og vertsvisningen viser «43 %», og lagenes poeng er fortsatt vanlige poeng. Et spill fra et ferdig sett har 100 svarsett, så prosenten er lik antallet.

## Utrulling: migreringene kan kjøres før merge
Migrering `0017` legger til `answer_group.extra integer not null default 0`. Migrering `0018` lager enumen `scoring_mode` og legger til `game.scoring` (not null, standard `count`) og `board_slot.respondents` (kan være null). Begge er rene tillegg: koden som kjører på piloten nå, nevner ingen av kolonnene, og nye rader får standardverdiene. `bmad-code-review` kjørte integrasjonstestene til koden på `main` mot det nye skjemaet, på PGlite og på Postgres 17, og den gamle koden virket. Unntaket var testene som lister kolonnene, og de skal feile på en ny kolonne.

1. Kjør `npm run db:migrate` mot Neon når som helst før merge, slik «How to migrate the pilot» i `tests/manual/checklist.md` beskriver (verdien fra `DATABASE_URL_UNPOOLED` som `DATABASE_URL`).
2. Merge denne PR-en. Vercel ruller ut `main` automatisk.
3. Sjekk piloten: legg til et svar i en gjennomgang, lås og velg prosent på lagoppsettet.

Et brett som blir låst mellom migreringen og utrullingen, får `respondents` null og kan bare spilles med antall. Velger verten prosent på et slikt brett, står det «Dette brettet ble låst før prosent fantes. Velg antall.», og ingenting blir skrevet. En revert av koden etter merge er trygg, i motsetning til `0016`: gammel kode skjuler bare grupper verten har lagt til, og ignorerer justeringene.

## Tester
- **8.8 og 8.9 (e2e):** utfylling fra tomt og fra mellomrom, at navnet følger neste sett også etter «Jeg skriver egne», at skrevet tekst står, og at spillet lages med navnet. `/spill/sett` uten innlogging sender til `/logg-inn`. Siden viser nøyaktig spørsmålene, ingen gruppenavn og ingen antall, og «Lag spill med «Hjemme»» lager et klart spill.
- **8.10 (integrasjon og e2e):** flytting av en hel gruppe, «Legg til svar» med validering og `NOT_FOUND` for fremmede spørsmål, «Endre antall» med lagring av `extra`, regnestykkene for sammenslåing og flytting (også inn i en gruppe verten har lagt til), gulvet på 1 og at låsen fryser de justerte antallene. `authz.test.ts` sender vert Bs kall mot vert As spill for begge de nye handlingene. E2e-testen dekker knappene, uendret verdi, opplesning av feil, «under streken» og «justert av deg».
- **8.11 (integrasjon og e2e):** valget lagres, prosent avvises på et gammelt brett uten at noe skrives, avrunding (62,5 → 63) og taket på 100, en poengsum over 100, angre, og prosenttegnet på både poenggitte og ikke-poenggitte ruter på TV-en. Hver rute i et spill fra et ferdig sett har 100 svarsett. Anonymitetstesten lister de nye kolonnene.

## Review
Rapportene ligger i `.docs/implementation-artifacts/reviews/story-8-8-til-8-11-*.md`. Hver spesifikasjon har seksjonen «Review fixes», med hvert funn og commit. Alle funnene ble sjekket i koden før de ble rettet.
- **`bmad-code-review`:** «Approve», 0 høy, 0 medium og 7 lave.
  - Rettet: fremmed spill for «Legg til svar» og «Endre antall» i `authz.test.ts`, og AC3-testen, som leste et øyeblikksbilde fra før kallene og derfor ikke kunne feile.
  - Rettet: et uendret antall lagres ikke lenger. Før fjernet det gjennomgått-merket og telte som en redigering i bruksrapporten (SM-5).
  - Rettet: tre manglende tester, FR-25 i PRD-en som fortsatt sa «summen av antallene», og FR-ID-er i testtitlene.
  - Funn 7 (feltet kunne ikke lagres på iPhone) var foreslått utsatt, men er løst med knappene fra impeccable S1.
- **`ponytail-review`:** «Ship», ingen «must».
  - Rettet: uendret antall (samme som over), tittelen som ble stående etter «Jeg skriver egne», to utdaterte kommentarer og to manglende tester.
  - Avvist: å slå sammen tilstandene for nytt navn og antall. Etter knappene er de ikke lenger nesten like, og det ville rørt koden for nytt navn uten noen gevinst.
- **`impeccable` audit:** 18/20, ingen «must» og fire «should». Alle de fire er rettet:
  - S1: «Lagre» og «Avbryt» på «Endre antall».
  - S2: feltfeil leses opp i det høflige live-området, for antall, nytt navn og «Legg til svar».
  - S3: «justert av deg» i stedet for «satt av deg», og hjelpelinja «Svarene gir N personer.».
  - S4: kunngjøringene sier «under streken, vises ikke i spillet», og flytting av en hel gruppe nevner plassen.
  - Av de små funnene er dette rettet: hintet i valglinja når det finnes en flytteliste (N2), knappen på `/spill/sett` (N3), tittelutfyllingen (N4), setningen om prosent under prosentvalget (N5), og tilgjengelig navn og feiljustering i skjemaene (N6).
  - Ikke gjort: «Velg gruppe» som første valg i flyttelista (overlatt til gruppa), å holde «Legg til svar» åpent etter lagring (kontrakten sier at det lukkes) og plasseringen av avkrysningsboksen mens antallet redigeres (kosmetisk). N1 krevde ingen endring.
  - Hele e2e-kjøringen fant en test fra story 5.2 som ventet hintet med én gruppe valgt. Testen og UX-DR12 er oppdatert.

## Sjekker
Lint, format og typecheck er rene. `npm run test`: 856 passerer (1 hoppet over). `npx drizzle-kit check` er ren. `npm run test:e2e`: 110 av 112 passerte i siste fulle kjøring. De to som feilet (`play.spec.ts` med en tidsgrense på 1,5 s for TV-synk, og `progress.spec.ts`), rører ikke denne branchen og passerte 10 av 10 da de ble kjørt alene. Maskinen hadde høy last fra en annen e2e-kjøring. Integrasjonstestene mot Postgres 17 ble kjørt av `bmad-code-review` før rettingene og kjøres igjen i CI.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
