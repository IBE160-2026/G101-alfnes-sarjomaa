# G101 — Claudeception

Gruppeprosjekt i **IBE160 Programmering med KI** ved Høgskolen i Molde, høsten 2026 (15 studiepoeng).
Her ligger appen, og dokumentasjon av hvordan vi bygde, testet og kvalitetssikret den med KI.

## Produkt

**Toppsvar** er et Family Feud-aktig festspill. Verten lager spørsmål om sin egen gjeng, og
deltakerne svarer anonymt i fritekst. En språkmodell grupperer like svar til rangerte topplister.
Verten retter, og gjengen spiller. Spillet trenger to vinduer, ett på PC-en og ett på TV-en,
eller to enheter: TV-visningen viser bare brettet for rommet, og verten styrer spillet fra
vertsvisningen med fasit på sin egen skjerm. Trinn 2: ferdige spørsmålssett, uten innsamling.

Verten deler ut svarskjemaet med lenker. «Lag felles lenke» gir én lenke til hele gruppechatten,
der hver enhet som svarer, får sitt eget svarsett. Personlige lenker sendes til én og én, og
hver av dem gir ett svarsett. Et spill tar imot høyst 50 svarsett.

Pilot: <https://toppsvar.vercel.app>. Lokalt trengs verken nøkkel eller konto, se [Utvikling](#utvikling).

## Slik ser det ut

Et oppdiktet spill, «Hyttetur 2026». Alle bildene er tatt lokalt i demomodus, og alle svarene
har lagrede avgjørelser, så grupperingen kommer fra `data/rulings/` uten noe live kall. Sju svarsett kom inn: tre fra telefoner som delte én felles
lenke, og fire via personlige lenker. Bildene tas på nytt med `scripts/skjermbilder.mjs`.

**Gjennomgangen.** Verten slår sammen, flytter, gir nytt navn og forkaster grupper. Verten kan
også flytte en hel gruppe inn i en annen, legge til et svar med eget antall og endre antallet
på en gruppe, og da står det «justert av deg» ved tallet. Her er én gruppe valgt, og «Egg og
bacon» flyttes inn i «Egg». Dommeren hadde alt slått sammen «Grøt» og «Havregrøt».

![Gjennomgangen med gruppen «Egg og bacon» valgt og valglinja med Flytt til gruppe nederst](docs-assets/skjermbilder/gjennomgang-valg.png)

**Spillet på TV-en.** Spillet spilles alltid med to vinduer eller to enheter. «Start spillet»
åpner lagoppsettet, der verten også velger om et svar gir poeng etter antallet som svarte det,
eller etter prosent av dem som svarte. Når lagene er navngitt, havner verten på spillsiden og åpner «Vertsvisning med
fasit» på PC-en og «Åpne TV-visning» på TV-en. Bruk TV-en som utvidet skjerm, ikke speilet, ellers
ser alle fasiten. I vertsvisningen avslører tall plasser, `M` gir bom, `Z` angrer, `T` gir neste
lag, `U` avslører uten poeng og `N` går til neste spørsmål. `F` i TV-vinduet gir fullskjerm.
Lagene ser bare brett og poeng.

<details>
<summary><b>TV-en på en annen enhet</b>: logg inn som verten</summary>

TV-visningen kan også åpnes på en annen enhet, for eksempel en PC koblet til TV-en. Den må være
logget inn som verten. Der vises aldri bom, fordi bom ikke lagres. TV-en følger trekkene innen
et par sekunder. Etter ti minutter uten trekk sjekker den sjeldnere, hvert tiende sekund, og går
tilbake til full fart ved neste trekk.

</details>

![TV-visningen med to avslørte svar og poengene til tre lag](docs-assets/skjermbilder/spill-brett.png)

| Deltakeren svarer på mobilen | Tre telefoner har svart via den felles lenken |
|---|---|
| <img src="docs-assets/skjermbilder/svarskjema-mobil.png" alt="Svarskjemaet på mobil med anonymitetsvarselet øverst" width="300"> | <img src="docs-assets/skjermbilder/felles-lenke-svar.png" alt="Spillsiden under innsamling med 3 svar mottatt" width="520"> |

<details>
<summary>Flere skjermbilder</summary>

| Skjerm | Bilde |
|---|---|
| Forsiden, med en markørdemo laget med Stageshow (her stillbildet som vises ved redusert bevegelse) | ![Forsiden på PC med overskrift, sammenligningen med Family Feud, språkknappen og demoen av vertens side og en telefon](docs-assets/skjermbilder/forside-1440.png) |
| Forsiden på mobil | <img src="docs-assets/skjermbilder/forside-375.png" alt="Forsiden på mobil med språkknappen, overskrift, knapp og starten på demoen" width="300"> |
| Appen finnes på norsk og engelsk, og språkknappen øverst bytter | ![Forsiden på engelsk med knappen Norsk øverst](docs-assets/skjermbilder/forside-engelsk.png) |
| Spørsmålene skrives, og «Lag felles lenke» er hovedknappen | ![Spørsmålsredigering med tre spørsmål og knappene for felles og personlige lenker](docs-assets/skjermbilder/sporsmal.png) |
| Innsamlingen åpnes | ![Bekreftelsesdialog før innsamlingen åpnes](docs-assets/skjermbilder/apne-innsamling-dialog.png) |
| Den felles lenken vises bare én gang | ![Panelet Kopier lenken nå med den felles lenken](docs-assets/skjermbilder/invitasjonslenker.png) |
| Svaret er lagret | <img src="docs-assets/skjermbilder/svar-lagret-mobil.png" alt="Bekreftelsen etter innsending på mobil" width="300"> |
| Innsamlingen stenges | ![Bekreftelsesdialog før innsamlingen stenges](docs-assets/skjermbilder/steng-dialog.png) |
| Dommeren er ferdig (3 spørsmål, 17 grupper, ingen til manuell gruppering) | ![Spillsiden etter grupperingen](docs-assets/skjermbilder/gruppering-ferdig.png) |
| Gjennomgang av ett spørsmål, med et svar lagt til av verten og en forkastet gruppe | ![Gjennomgangen med «Rundstykker» justert av deg, «Egg og bacon» flyttet inn i «Egg» og «Kaffe» forkastet](docs-assets/skjermbilder/gjennomgang.png) |
| Forkastede grupper | ![Forkastet-seksjonen med Angre forkasting](docs-assets/skjermbilder/gjennomgang-forkastet.png) |
| Brettet er låst | ![Spillsiden etter at brettet er låst](docs-assets/skjermbilder/brett-last.png) |
| Lagene navngis, og poengene velges | ![Lagoppsettet med tre lag og valget mellom antall og prosent](docs-assets/skjermbilder/lagoppsett.png) |
| Vertsvisningen med fasit | ![Vertsvisningen med fasiten, to avslørte svar, knappene med hurtigtaster og lagene](docs-assets/skjermbilder/spill-hurtigtaster.png) |
| Sluttstillingen på TV-en | ![Sluttstillingen på TV-visningen med vinnerlaget øverst](docs-assets/skjermbilder/sluttstilling.png) |
| Ferdige sett (trinn 2): et spill som er klart uten innsamling | ![Siden Ferdige sett med spørsmålene i settet Hjemme](docs-assets/skjermbilder/ferdige-sett.png) |
| TV-en med prosent av dem som svarte, i et spill fra et ferdig sett | ![TV-visningen med 43 % og 30 % på de to avslørte svarene og kilden til settet](docs-assets/skjermbilder/tv-prosent.png) |

</details>

## Flytene

Laget i [Excalidraw](https://excalidraw.com). `.excalidraw`-fila ved hvert bilde kan åpnes og
redigeres der.

**Oversikt.** Piloten kjører på Vercel og Neon i Frankfurt. Lokalt trengs ingen av delene.
[Kilde](docs-assets/diagrammer/oversikt.excalidraw)

![Oversikt: vert og deltakere, Toppsvar på Vercel, Neon Postgres, OpenRouter, GitHub og lokal kjøring](docs-assets/diagrammer/oversikt.png)

<details>
<summary><b>Vertsflyt</b>: spillets tilstander, fra utkast til sluttstilling</summary>

![Vertens flyt gjennom spillets tilstander](docs-assets/diagrammer/vertsflyt.png)

[Kilde](docs-assets/diagrammer/vertsflyt.excalidraw)

</details>

<details>
<summary><b>Deltakerflyt</b>: felles eller personlig lenke, ett svarsett per enhet, kan endres til innsamlingen stenges</summary>

![Deltakerens flyt fra lenke til lagrede svar](docs-assets/diagrammer/deltakerflyt.png)

[Kilde](docs-assets/diagrammer/deltakerflyt.excalidraw)

</details>

<details>
<summary><b>Anonymitet</b>: stengingen kutter koblingen mellom lenke og svar</summary>

Grensen: selve svarteksten kan avsløre hvem som skrev den.

![Hva som skjer med dataene før stenging, ved stenging og etter låsing](docs-assets/diagrammer/anonymitet.png)

[Kilde](docs-assets/diagrammer/anonymitet.excalidraw)

</details>

<details>
<summary><b>Gruppering</b>: dommeren foreslår, verten bestemmer</summary>

![Dommeren, de tre leverandørene og fallback til manuell gruppering](docs-assets/diagrammer/gruppering.png)

[Kilde](docs-assets/diagrammer/gruppering.excalidraw)

</details>

<details>
<summary><b>Arkitektur</b>: koden i src/app, src/server og src/lib</summary>

![Arkitekturoversikt](docs-assets/diagrammer/arkitektur.png)

[Kilde](docs-assets/diagrammer/arkitektur.excalidraw)

</details>

## Anonymitet

Ingen kan se hvem som skrev hvilket svar, heller ikke verten. Svarene kan bli sendt til en
ekstern KI-tjeneste for gruppering. Begge deler står øverst i svarskjemaet.

Spill slettes 30 dager etter at de er spilt, ellers 90 dager etter siste endring. Slettingen
kjører når en vert åpner spillsidene (høyst én gang i timen), og i piloten også fra Vercel Cron
den 1. i hver måned. Står piloten ubrukt, kan et spill derfor ligge opptil rundt to måneder.
Pilotdatabasen slettes når emnet er over.

<details>
<summary>Grensene: hvem kan se hva</summary>

1. Verten leser hvert svar slik det er skrevet. Skrivestil anonymiseres ikke.
2. Før stenging kan den som driver databasen, koble en lenkes hash til svarsettet.
3. Etter stenging kan databasens skrivelogg, frigjorte sider og leverandørens historikk holde
   slettede rader en stund.
4. Mellom stenging og låst brett kan antallet svar per spørsmål koble en persons svar på tvers
   av spørsmål. Nøkler og rangering slettes når brettet låses.
5. Med live gruppering sendes svartekstene til modell-leverandøren.
6. Pilotens tilgangslogger lagrer IP-adresser og tidspunkt, aldri lenkens token.
7. Minstekravet på tre svarsett beskytter mot en nysgjerrig vert, ikke mot en som svarer selv
   gjennom lenker hen beholder.
8. Svarene kan bare leses på enheten som sendte dem. Endrer du fra en annen enhet, starter du
   på nytt.
9. Et usendt utkast ligger i nettleseren på deltakerens enhet. Andre som bruker enheten, kan
   lese det.
10. På en felles lenke hindres dobbeltsvar per enhet, ikke per person. Én person kan svare to
    ganger fra to nettlesere, og alle som har lenken, kan svare. Del den derfor bare i gruppa.
    Én person med lenken kan fylle taket på 50 svarsett, og å trekke tilbake lenken sletter også
    de ærlige svarsettene som kom gjennom den.
11. Antall som verten har satt eller lagt til i gjennomgangen, er ikke svar fra deltakerne. Et
    brett med slike tall viser altså ikke bare hva gjengen svarte. Gjennomgangen merker tallene
    «justert av deg», men TV-en viser bare tallet. Justeringen er ett tall på gruppen og er ikke
    knyttet til noe svar eller svarsett.

Bakgrunn: [endringsforslaget fra 23. november](.docs/planning-artifacts/sprint-change-proposal-2026-11-23.md).

</details>

## Ferdige spørsmålssett

Velg et sett under «Spørsmål» når du lager spillet. Er navnet tomt, får spillet navnet på
settet. Da er brettet klart med en gang, uten innsamling og gjennomgang (FR-33, trinn 2).
Lenken «Les spørsmålene i settene» viser alle spørsmålene først, uten svarene, og hvert sett
kan startes derfra. Spørsmålene og tellingene kommer fra
[ProtoQA](https://github.com/iesl/protoqa-data) av ProtoQA-forfatterne (IESL, UMass Amherst),
lisensiert under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), oversatt og
tilpasset av oss. TV-visningen viser kilden.
[Kreditering og endringer](data/protoqa/ATTRIBUTION.md). På engelsk brukes ProtoQAs egne engelske
spørsmål, med engelske gruppenavn og de samme tellingene
([`protoqa-en.json`](data/question-sets/protoqa-en.json)). Språket verten bruker når spillet
lages, avgjør hvilken utgave spillet får, og spillet beholder den.

<details>
<summary>De fem settene</summary>

- **Hjemme:** Nevn noe folk pleier å gjøre før de går hjemmefra til jobben. Nevn noe folk kan gjøre om garasjen til. Nevn noe i huset som ofte må byttes ut. Nevn noe folk kjøper til et hus, men ikke til en leilighet. Nevn noe folk kjøper som varer lenge.
- **Mat og drikke:** Du kjøper melk, egg, sukker og fløte. Nevn noe du trolig skal lage. Nevn en grønnsak som er omtrent like stor som hodet ditt. Nevn noe du trenger for å lage pizza. Nevn noe en idrettsutøver ikke ville hatt i kjøleskapet sitt. Nevn noe butikker deler ut gratis for å lokke til seg kunder.
- **Jobb og reise:** Nevn en luksus folk må klare seg uten når de er på reise. Nevn en grunn til å endre returbilletten. Nevn en grunn til at en bilist må stoppe i veikanten. Nevn en jobb der man må være våken om natten. Nevn en grunn til å gi servitøren godt med tips.
- **Barn og oppvekst:** Nevn noe som beskytter barn. Nevn noe foreldre sier at barna ikke får lov til. Nevn noe man kan gjøre etter videregående i stedet for å studere videre. Nevn noe folk husker helt til de blir gamle. Nevn et klesplagg du ikke ville lånt bort til noen.
- **Blandet drops:** Nevn et dyr man kan lære å gjøre triks. Nevn noe som er vanskelig å gjette om en person du nettopp har møtt. Nevn en grunn til at noen går med hansker. Nevn noe folk gjør mens tannlegen undersøker dem. Nevn noe du kan finne på å ødelegge med vilje.

</details>

## Norsk og engelsk

Hele appen finnes på norsk (standard) og engelsk. Knappen «English» øverst på sidene (unntatt TV-visningen) bytter
språk, og på en engelsk side heter den «Norsk». Valget huskes på enheten i en informasjonskapsel
(`locale`), så verten, deltakerne og TV-en kan ha hvert sitt språk; TV-siden følger vertens valg
fordi den åpnes i vertens nettleser. Uten et valg er appen alltid på norsk, uansett hvilket språk
nettleseren ber om. Alt appen selv skriver er oversatt, også feilmeldinger, sidetitler og det skjermlesere
leser opp, mens det verten skriver og svarene oversettes aldri. Gruppering og dommeren er de
samme på begge språk.

Tekstene ligger i én fil per område i [`src/lib/i18n/`](src/lib/i18n/), med norsk og engelsk
side om side, og typene sørger for at ingen nøkkel mangler på ett av språkene. Vi valgte dette
framfor et i18n-bibliotek fordi appen har to språk og ingen flertallsregler som trenger mer enn
to nøkler.

## Poeng som antall eller prosent

På lagoppsettet velger verten «Poeng»: «Antall som svarte» (standard) eller «Prosent av dem som
svarte». Med prosent er et avslørt svar verdt andelen av svarsettene som svarte på spørsmålet,
avrundet og høyst 100, og TV-en viser for eksempel «43 %». Lagenes poeng er vanlige poeng, og
summen på ett spørsmål kan bli over 100 fordi hver deltaker kan gi opptil fem svar. Ferdige sett
regnes som svar fra 100 personer, så der er prosenten lik tallet. Et brett som ble låst før
denne funksjonen kom, kan bare spilles med antall.

## Medlemmer

- Sondre Alfnes

Arbeidet i repoet er gjort av Sondre, med KI. Gruppa ble registrert med Daniel P Sarjomaa også,
men han har ikke bidratt (ingen commits, PR-er, logger eller sjekker) og er ikke med i innleveringen.

## Leveranser

| Dokument | Fase | Innhold |
|----------|------|---------|
| [`product-brief.md`](product-brief.md) | Fase 1, arbeidskrav | Hva, hvorfor og for hvem. Revidert etter tilbakemelding |
| [`proposal.md`](proposal.md) | Bakgrunn | Stack, datamodell og risiko i fjorårets format |
| [`PRD.md`](PRD.md) | Fase 2 | Krav i trinn 1 og trinn 2 |
| [`DESIGN.md`](.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/DESIGN.md) og [`EXPERIENCE.md`](.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/EXPERIENCE.md) | Fase 3 | UX, med [mockup](.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/mockups/key-screens.html) |
| [`ARCHITECTURE-SPINE.md`](.docs/planning-artifacts/architecture/architecture-Toppsvar-2026-11-21/ARCHITECTURE-SPINE.md) | Fase 3 | Arkitekturbeslutninger AD-1 til AD-24 |
| [`refleksjonsrapport.md`](refleksjonsrapport.md) | Uke 48–49 | Refleksjonsrapporten, 30 % av karakteren |
| [`tilbakemelding-prd.md`](tilbakemelding-prd.md) | Fase 2 | Formativ tilbakemelding på PRD-en, 12. november |

`product-brief.md` og `PRD.md` genereres fra `.docs/planning-artifacts/` med
`./scripts/sync-brief.sh`. Rediger kildene der.

## Prosess

Vi følger **BMAD Method v6.12.0**: brief → PRD → UX og arkitektur → epics og stories →
implementering. Rammeverket ligger i `_bmad/`, skillene i `.claude/skills/`. `ponytail` er alltid
på ved koding: minste endring som løser oppgaven, uten å kutte krav, tester eller sikkerhet.
Designet følger `impeccable`. Forsiden er laget med `stageshow` (demoen), `design-taste-frontend`
og `hallmark` (regler mot KI-preg og linteren `sloplint`). Disse fire har en `VENDORED.md` om
kilde, lisens og hva som er utelatt. UI/UX Pro-skillene (`ui-ux-pro-max`, `ui-styling`, `design`,
`design-system`, `brand`, `banner-design` og `slides`) ble lagt inn i fase 1 og er ikke brukt i
appen. Promptene arkiveres i [`prompting/`](prompting/README.md).

## Status

Per 1. desember. Trinn 1 ble fryst 30. november (git-taggen `trinn-1-frys`). Etter det kommer bare feilrettinger, tester og dokumentasjon.

- **Trinn 1 har bestått SM-1.** Testene og [sporingen](tests/TRACE.md) er grønne, og de
  [manuelle sjekkene](tests/manual/checklist.md) (A1–A10, T1–T9, D1, F1, P1–P3) og
  [anonymitetsrevisjonen](tests/manual/anonymity-audit.md) besto 30. november. En ny revisjon 1. desember, med dump rett etter stenging, fant at svar kan kobles på tvers av spørsmål fram til brettet låses. Det står som grense 4 under «Anonymitet» og som kjent grense i PRD-en (SM-3). Sondre gjorde
  alle sjekkene alene, også de som ber om en andre person. Det er et avvik fra fremgangsmåten,
  og det står ved hver sjekk.
- **Det som har glidd.** Målingen på ekte norske svar (SM-4) er ikke kjørt og flyttes til
  trinn 2. Av trinn 2 er egen rekkefølge på brettet (FR-22), hjelp til gjetninger (FR-28) og
  strikes og steals (FR-29) ikke bygget. Piloten kjører, med Vercel Cron én gang i måneden, og
  kjennelsene er tatt opp live på nytt.
- **Mye av trinn 2 er levert** ved siden av trinn 1, etter gruppens valg: [ferdige
  spørsmålssett](#ferdige-spørsmålssett) (FR-33), TV-visning og vertsvisning med fasit, som er
  den eneste måten å spille på, en felles lenke til gruppechatten, flere verktøy i
  gjennomgangen (flytte en hel gruppe, legge til svar og sette antall), [poeng i
  prosent](#poeng-som-antall-eller-prosent), ny forside og [engelsk](#norsk-og-engelsk).
- **Dommeren mot ProtoQA (SM-2): B-cubed F1 0.6849**, under målet på 0.70. Spørsmål med mange
  ulike svar faller tilbake til én gruppe per svar, og verten slår sammen i gjennomgangen.
  ProtoQA er engelsk. `npm run judge:eval` gjentar tallet uten nett.

<details>
<summary>SM-2: alle versjoner som er prøvd</summary>

Promptversjon 1 og `deepseek/deepseek-v4.1-flash`, 52 spørsmål.

| Resonnering | F1 | Presisjon | Recall | Kall per spørsmål | Falt tilbake |
|---|---|---|---|---|---|
| `none`, lagret | **0.6849** | 0.9809 | 0.5261 | 1.40 | 15, `INVALID_OUTPUT` |
| `none`, første kjøring | 0.6739 | – | – | – | 14, `INVALID_OUTPUT` |
| `medium` | 0.6545 | 0.9911 | 0.4886 | 1.04 | 25, `TIMEOUT` |
| `high` | 0.6304 | 0.9979 | 0.4607 | 1.00 | 33, `TIMEOUT` |

Uten resonnering teller modellen feil fra rundt 40 ulike svar. Med resonnering går store spørsmål
over tidsgrensen på 30 s. Se [historie 7.2](.docs/implementation-artifacts/spec-7-2-judge-evaluation-against-protoqa.md).

</details>

## Utvikling

Krever Node.js 22.13 eller nyere (testet på 22 og 26). Ingen database, nøkkel eller konto.
Pakk ut zip-fila i en tom mappe og gå inn i den, eller klon repoet:

```bash
git clone https://github.com/IBE160-2026/G101-alfnes-sarjomaa.git
cd G101-alfnes-sarjomaa
npm install
npm run demo                # skriver ut innloggingen
```

Åpne <http://localhost:3000/logg-inn> og logg inn med `demo@toppsvar.test` og `demo-passord`.
Er port 3000 opptatt, kjør `PORT=4000 npm run demo` og åpne samme port.
Demospillet er oppdiktet og har seks svarsett. Steng innsamlingen, så grupperer dommeren fra
lagrede avgjørelser. Demoverten kan også lage et spill fra et ferdig spørsmålssett.
`.data/demo` lages på nytt ved hver start. `npm run dev` starter tomt i `.data/local`.

Installasjonen og demoen skriver ut noe som ser ut som feil, men er ventet: «.env.local not
found», noen advarsler om utdaterte pakker og 4 moderate funn fra `npm audit`. Funnene ligger i
`drizzle-kit`, som bare brukes i utvikling (`npm audit --omit=dev` gir 0). Ikke kjør
`npm audit fix --force`: den nedgraderer `drizzle-kit` og ødelegger `db:generate`.

### Med Docker

Med Docker trengs bare Docker (Docker Desktop eller OrbStack), ikke Node. Én kommando starter
samme demo, også uten nøkkel:

```bash
docker compose up --build
```

Åpne <http://localhost:3000> og logg inn med `demo@toppsvar.test` og `demo-passord`. Første bygg
tar rundt ett minutt. Databasen er med i containeren: en innebygd PostgreSQL (PGlite), som får
demodataene ved hver start. Det er ingen egen databasecontainer, og ingenting annet skal
installeres. Stopp med Ctrl+C eller `docker compose down`. Dataene forsvinner med containeren.

Uten Compose:

```bash
docker build -t toppsvar .
docker run --rm -p 3000:3000 toppsvar
```

Er port 3000 opptatt, bruk samme port begge steder, fordi lenkene i appen følger `PORT`:
`docker run --rm -e PORT=4000 -p 4000:4000 toppsvar`. Demoen bruker alltid de lagrede
avgjørelsene. Vil du ha live gruppering, start appen tom med nøkkelen i stedet:
`docker run --rm -p 3000:3000 -e OPENROUTER_API_KEY=<nøkkel> toppsvar npm run dev`.

### Nøkler og dommeren

**Appen kjører uten noen nøkkel.** Variablene står i [`.env.example`](.env.example). Kopier den
til `.env.local` for å endre noe.

<details>
<summary>Miljøvariablene</summary>

| Variabel | Standard | Hva den gjør |
|---|---|---|
| `DATABASE_URL` | `pglite://.data/local` | `pglite://<mappe>`, `pglite://:memory:` eller `postgres://…` |
| `PORT` | `3000` | Porten appen lytter på. For `npm run dev` og `npm start` settes den i skallet (`PORT=4000 npm run dev`), fordi Next leser porten før `.env.local`. `npm run demo` tar den fra skallet eller fra `.env.local`. Står `PORT` likevel i `.env.local`, peker lenkene dit (via `APP_BASE_URL`) mens appen lytter på 3000 |
| `APP_BASE_URL` | `http://localhost:<PORT>` | Adressen i lenkene. `https` slår på sikre informasjonskapsler |
| `OPENROUTER_API_KEY` | tom | Slår på live gruppering gjennom OpenRouter |
| `JUDGE_PROVIDER` | `openrouter` med nøkkel, ellers `replay` | `openrouter`, `replay` eller `mock` |
| `JUDGE_MODEL` | `deepseek/deepseek-v4.1-flash` | Modellen dommeren bruker live |
| `DEMO_MODE` | tom | `1` viser demoinnloggingen og demobåndet |
| `REGISTRATION_CODE` | tom | Krever denne koden ved registrering |
| `CRON_SECRET` | tom | Slår på `GET /api/purge` med denne hemmeligheten |

`npm run demo` setter selv `DATABASE_URL`, `JUDGE_PROVIDER`, `DEMO_MODE` og `APP_BASE_URL`.

</details>

**Uten nøkkel** bruker dommeren lagrede avgjørelser i `data/rulings/`. Svar som en lagret
avgjørelse for samme spørsmål dekker, får sine lagrede grupper, og hvert av de andre svarene blir
en egen gruppe. Dekkes ingen svar, blir hvert ulike svar en egen gruppe (`NO_KEY`), og verten slår
sammen for hånd. `npm run demo` bruker alltid de lagrede avgjørelsene, også når `.env` har en
nøkkel.

**Med nøkkel** (`OPENROUTER_API_KEY` i `.env` eller `.env.local`) grupperer dommeren live under
`npm run dev` og `npm start`
([målinger](.docs/planning-artifacts/architecture/architecture-Toppsvar-2026-11-21/delivery-notes.md)).
Bare et spørsmål med nøyaktig de samme svarene som en lagret avgjørelse hentes derfra. Feiler
kallet, for eksempel uten nett eller med en ugyldig nøkkel, faller spørsmålet tilbake til én
gruppe per svar med årsaken `ERROR`.
Det koster lite: med standardmodellen `deepseek/deepseek-v4.1-flash` på OpenRouter (USD 0,05 per
million tokens inn og 0,20 ut) er grupperingen av et vanlig spill, 30 svarsett, 15 spørsmål og opptil 5 svar per spørsmål,
anslått til rundt USD 0,004, altså under 5 øre. Det største spillet appen tillater, 50 lenker og
20 spørsmål, er anslått til rundt USD 0,008, og høyst det dobbelte om kall må gjentas. Tallene er
estimater fra tokentellingen, ikke en faktura.
En nøkkel eksportert i skallet vinner over `.env` i nøkkelskriptene (Nodes `--env-file`
overstyrer ikke), så sjekk `echo $OPENROUTER_API_KEY` først.

<details>
<summary>Skript som bruker nøkkelen (aldri i testene eller CI)</summary>

```bash
npm run judge:smoke         # ett live kall: modell, ventetid, tokens og grupper; hopper over uten nøkkel
npm run judge:record -- inn.json .data/rulings/ut.json   # tar opp avgjørelser (AD-14); bare under .data/ eller data/rulings/demo.json og protoqa-dev.json
```

</details>

### Tester

Testene trenger verken nøkkel eller nettverk:

```bash
npm test                          # Vitest: enhets- og integrasjonstester
npx playwright install chromium   # én gang
npm run test:e2e                  # Playwright, på port 3100 og 3101
npm run judge:eval                # dommeren mot ProtoQA, fra lagrede avgjørelser
```

Stopp `npm run dev` og `npm run demo` før e2e: Next tillater bare én `next dev` per repo.
Går en test i `tests/integration/auth.test.ts` ut på tid på en travel maskin, kjør den alene på
nytt med `npx vitest run tests/integration/auth.test.ts`. Passordhashingen er treg med vilje, og
testfilene kjører parallelt.

CI kjører lint, format, typesjekk, migrasjonssjekk, testene, `judge:eval`, e2e og en
demosjekk på Node 22 og 26 uten nøkkel, og integrasjonstestene mot Postgres 17 i en egen jobb
(se [`ci.yml`](.github/workflows/ci.yml)). Feilloggen fra e2e er `dev.log` i en
`toppsvar-e2e-*`-mappe under `$TMPDIR` (macOS) eller `/tmp` (Linux).

<details>
<summary>Database og migrasjoner</summary>

Skjemaet er `src/server/db/schema.ts`. `npm run db:generate` skriver SQL til `drizzle/`, og
`npm run db:migrate` kjører den mot `DATABASE_URL`. PGlite migreres automatisk. Stopp
`npm run dev` før `db:migrate` (én prosess per PGlite-mappe), og start dev på nytt etter
`db:generate`. Slett `.data/` for å nullstille.

</details>

## Dokumentasjon

All prosjektdokumentasjon ligger i [`wiki/`](wiki/index.md): emnekrav, tidsplan, BMAD-faser og
beslutningslogg.

```bash
./scripts/sync-brief.sh     # regenererer product-brief.md og PRD.md
./scripts/scan-cohort.sh    # ser hva andre grupper i emnet har levert
```

<details>
<summary>Mappene</summary>

| Mappe | Innhold |
|---|---|
| `src/app`, `src/components` | Sidene, rutene og komponentene |
| `src/server` | Moduler med databasetilgang, og dommeren |
| `src/lib` | Ren logikk og grenser, delt av resten |
| `src/cli` | Skriptene bak `demo`, `seed:sizing`, `judge:*` og `db:*` |
| `tests/` | Testene, [sporingen](tests/TRACE.md) og [de manuelle sjekkene](tests/manual/checklist.md) |
| `data/` | ProtoQA-data, de ferdige spørsmålssettene og lagrede avgjørelser |
| `drizzle/` | Migrasjonene |
| `docs-assets/` | Skjermbilder og diagrammer |
| [`.docs/`](.docs/) | BMAD-artefaktene: brief, PRD, UX, arkitektur, epics og én spesifikasjon per historie |
| [`wiki/`](wiki/index.md) | Prosjektdokumentasjonen |
| [`prompting/`](prompting/README.md) | Promptarkivet |
| `_bmad/`, `.claude/skills/` | BMAD-rammeverket og skillene |

</details>

<details>
<summary>Innleveringszip</summary>

```bash
./scripts/make-zip.sh       # G101-alfnes-sarjomaa.zip i rotmappa, fra git archive HEAD
```

Bare committede filer kommer med, aldri `.env.local`, `.idea/`, `.data/` eller `node_modules/`.
Skriptet advarer om endringer som ikke er committet. Git-historikken er ikke med i zipen, den
ligger på <https://github.com/IBE160-2026/G101-alfnes-sarjomaa>.

</details>
