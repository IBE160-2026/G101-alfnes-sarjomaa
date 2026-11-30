# Refleksjonsrapport - Programmering med KI

> **Status:** Utkast laget med KI 2026-11-24 fra kildene i repoet, oppdatert og kortet ned 2026-11-30 (HEAD `61056e8`). Gruppa må lese, rette og skrive de markerte delene før innlevering i Canvas 5. desember.
>
> Utkastet er på ca. 4 600 ord, medregnet stiene og **[Gruppa skriver]**-markeringene. Gruppas egen tekst bør ikke ta rapporten over ca. 5 000 ord (malen sier 3 000–5 000). Markeringene gjelder meninger og opplevelser som repoet ikke kan vise. Alle tall og eksempler har en sti i repoet, og tallene gjelder per 30. november.

## 1. Gruppeinformasjon

**Gruppenavn:** G101 – Claudeception (repo `IBE160-2026/G101-alfnes-sarjomaa`)

**Gruppemedlemmer:**

- Sondre Alfnes - [Student-ID/E-post]
- Daniel P Sarjomaa - [Student-ID/E-post]

**Dato:** [DD.MM.ÅÅÅÅ]

---

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

Vi har laget **Toppsvar**, et festspill i Family Feud-stil der verten lager spørsmålene om sin egen gjeng (`README.md`, `product-brief.md`). Verten skriver spørsmål og deler ut lenker. Deltakerne svarer anonymt i fritekst på mobilen. Når innsamlingen stenges, grupperer en språkmodell («dommeren») like svar, som «Ullsokker», «ullsokker» og «ullsokkar». Verten retter grupperingene, og gjengen spiller om topplistene på en delt TV-skjerm.

Tesen i PRD-en er *dommeren foreslår, verten bestemmer* (`PRD.md`, §1). Tre krav har styrt nesten alle tekniske valg: **anonymitet**, slik at ingen, heller ikke verten, kan koble et svar til en person (FR-11 til FR-13), **ingen nøkkel**, slik at sensor kan kjøre hele flyten uten API-nøkkel (FR-30 til FR-32), og **deling i trinn 1 og 2** etter faglærers råd (`wiki/prosjekt/beslutninger.md`, 2026-10-12). Piloten kjører på <https://toppsvar.vercel.app>.

### 2.2 Arbeidsmetodikk

**Hvordan fordelte dere oppgaver?**

Alle 462 commits fra gruppa er gjort av Sondre Alfnes. De 6 andre er faglærers filer (`git shortlog -sne`). Alle 17 pull requests (#1–#9 og #19–#26) er opprettet og merget av samme konto (`gh pr list --state merged`). Se 3.2.

> **[Gruppa skriver]** Beskriv kort hvordan arbeidet ble lagt opp, også det som ikke synes i git, som testing i piloten og lesing av dokumenter.

**Hvilke verktøy brukte dere for samarbeid?**

Git og GitHub, med dokumentasjon på `main` og én branch og én PR per epic fra 21. november, fordi sensorveiledningen nevner «branches, pull requests, issues» (`wiki/kurs/sensorveiledning-del-1.md`). KI-en committet lokalt i små biter med norske meldinger, og Sondre pushet. Beslutninger står i `wiki/prosjekt/beslutninger.md`, sesjonslogger i `.logs/sondre-alfnes/`, og de åpne punktene før frysen ble lagt inn som GitHub Issues #10–#18. Sju av dem ble lukket 30. november.

> **[Gruppa skriver]** Hvilke kanaler, om noen, ble brukt mellom gruppemedlemmene?

**Hvordan brukte dere KI-verktøy i prosessen?**

I fase 1–2 brukte vi Claude Code interaktivt med `bmad-product-brief` og `bmad-prd`. I fase 3–4 delegerte én orkestrator (Claude Opus 5.5 i Claude Code) arbeidet til subagenter:

- En byggeagent per story eller epic, på egen branch, som først lastet `ponytail` (minste endring som løser hele oppgaven) og `impeccable` for brukergrensesnitt (`prompting/fase-4-implementering/story-prompt-mal.md`). Fra 24. november ble flere bygget samtidig i hver sin git-worktree, slik at de ikke forstyrret Sondres testing.
- Orkestratoren kjørte lint, typesjekk og testene selv, «i stedet for å stole på agentens rapport» (`2026-11-22-epic-1.md`).
- Etter hver branch kjørte tre gjennomganger parallelt: `bmad-code-review`, `ponytail-review` og en `impeccable`-audit. Rapportene ble committet uendret før én opprettingsrunde, slik at funn og retting kan sammenlignes. Så fulgte PR-tekst, CI og merge (`prompting/fase-4-implementering/2026-11-29-epic-8-til-10.md`).
- Fra 30. november merger KI-en selv når en ny `ponytail-review` av den endelige koden sier «Ship» uten Must-funn og CI er grønn. PR-er med en migrering som ikke bare legger til, eller med et åpent produktvalg, skal vente på et menneske (`wiki/prosjekt/beslutninger.md`, 2026-11-30).

Av 468 commits har 440 en `Co-Authored-By: Claude`-linje.

### 2.3 Teknologi og verktøy

Versjonene står i `package.json`, og valgene er begrunnet i `ARCHITECTURE-SPINE.md` (`.docs/planning-artifacts/architecture/architecture-Toppsvar-2026-11-21/`).

- **Frontend:** Next.js 16.4.6 (App Router), React 19.3.1, TypeScript 6.0.3 og Tailwind CSS 4.3.5.
- **Backend:** Server Actions, tre route handlers, Drizzle ORM og zod. Egen innlogging med scrypt og sesjoner i databasen.
- **Database:** PGlite lokalt (uten installasjon eller konto), Neon i Frankfurt i piloten og Postgres 17 i CI.
- **KI-verktøy:** Claude Code med Opus 5.5 som orkestrator og utvikler, og Sonnet til enkelte gjennomganger. Dommeren kaller `deepseek/deepseek-v4.1-flash` gjennom OpenRouter, og bruker lagrede avgjørelser i `data/rulings/` uten nøkkel.
- **Andre verktøy:** BMAD Method v6.12.0 med skillene i `.claude/skills/`, Vitest, Playwright med axe-core, ESLint, Prettier, GitHub Actions, Vercel og RTK.

### 2.4 Utviklingsfaser

Arbeidet fulgte BMAD fase for fase (`README.md`, «Prosess»). Promptene ligger i `prompting/`.

**Fase 1: Planlegging**

- **Brief (september).** Ideen kom fra et ekte innflyttingsselskap (`wiki/prosjekt/beslutninger.md`, 2026-09-13). Kildematerialet ligger i den gitignorerte mappa `.idea/`. Briefen ble levert 14. september. Promptene fra denne fasen er ikke arkivert, og mappa `prompting/fase-1-analyse/` som `prompting/README.md` viser til, finnes ikke.
- **Revisjon og PRD (oktober).** Etter faglærers tilbakemelding 6. oktober ble omfanget delt i trinn 1 og 2 (`prompting/fase-2-planlegging/2026-10-12-tilbakemelding-brief-og-prd.md`). PRD-en ble satt til `status: final` 13. oktober med 33 FR-er, 8 NFR-er og suksessmålene SM-1 til SM-7. Den siste prompten var «du bestemmer alt sammen gå i autopilot til prd er ferdig», så de gjenværende valgene ble delegert til KI-en, med begrunnelser i PRD §11.
- **UX, arkitektur og epics (21.–22. november).** Vi lå etter kullet (`wiki/kurs/tidsplan.md`). `bmad-ux` og `bmad-architecture` kjørte som to parallelle subagenter uten dialog, med bindende føringer for stacken (`prompting/fase-3-arkitektur/2026-11-21-ux-og-arkitektur-headless.md`). Resultatet ble designkontrakten, 24 arkitekturbeslutninger og 8 epics med 38 stories, delt opp for «ni dager og to personer» (`prompting/fase-3-arkitektur/2026-11-21-epics-og-stories.md`).

**Fase 2: Utvikling**

Implementeringen skjedde 22.–30. november og endte i PR #2–#9 og #19–#26. Epic 1–10 er merget, og 46 av 49 stories er ferdige. Story 8.2–8.4 (FR-22, FR-28, FR-29, alle trinn 2) er ikke bygget (`.docs/implementation-artifacts/sprint-status.yaml`). Hver story har en spesifikasjon med en gjennomgangsdel (`.docs/implementation-artifacts/spec-*.md`), og gjennomgangene ligger i `.docs/implementation-artifacts/reviews/`.

Story 8.5–8.11, 9.1, 9.2 og epic 10 sto ikke i planen. De kom av at Sondre testet piloten 24., 25. og 29. november og skrev korte ønsker tilbake: egen TV-visning og vertsvisning med fasit, én felles lenke til en gruppechat («poenget er at jeg sender samme link til en gruppechat. dette funker ikke nå»), flere verktøy i gjennomgangen, en ny forside og hele appen på norsk og engelsk (`2026-11-29-epic-8-til-10.md`).

Testene vokste fra 387 unit- og integrasjonstester og 81 e2e-tester etter epic 2 til 871 (pluss 1 hoppet over) og 128 per 30. november (`pr/pr-epic-10-norsk-standard.md`). `tests/TRACE.md` kobler hver FR og NFR til testene. Tempoet var svært ujevnt: 22 commits fra 7. september til 20. november, og 446 fra 21. til 30. november.

---

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

**Utfordring 1: Anonymitet som må bevises, ikke bare påstås**

- **Problem.** Ingenting skal koble et svar til en lenke eller et tidspunkt etter stenging (FR-11 til FR-13). Det er lett å bryte uten å merke det, med et `created_at`-felt, en auto-økende ID, radrekkefølgen i en dump eller en logglinje.
- **Løsning.** Stengingen er det eneste anonymiseringssteget (AD-7 til AD-10): lenkehashene slettes, svarene får en tilfeldig nøkkel per spørsmål, og tabellen ryddes med `VACUUM FULL`. Gjennomgangen av epic 3 fant at tre av testene ville vært grønne selv om beskyttelsen var fjernet (`reviews/epic-3-bmad-code-review.md`). De ble skrevet om og kontrollert mot at de feiler når beskyttelsen fjernes.
- **KI sin rolle.** KI-en skrev både skjemaet og testene, og bommet begge steder. Faglærer spurte hvordan vi har kontrollert at et KI-generert skjema oppfyller FR-12 og FR-13 (`tilbakemelding-prd.md`, §7). Den manuelle revisjonen (`tests/manual/anonymity-audit.md`) ga «pass» 30. november, men Sondre hadde begge rollene og var også forfatter av siste endring i de reviderte stiene, så kravet om en uavhengig revisor ble ikke oppfylt.

> **[Gruppa skriver]** Svar på faglærers spørsmål med egne ord. Hvordan ble skjemaet (`src/server/db/schema.ts`) og dumpen etter stenging kontrollert i revisjonen?

**Utfordring 2: Dommeren, fra mock-tester til ekte modell**

- **Problem.** Alle testene kjører uten nett, med en mock-dommer (NFR-3). Det første ekte kallet i story 4.4 ga tomt svar, fordi modellens resonnering brukte opp alle tokens (`reviews/epic-4-bmad-code-review.md`).
- **Løsning.** Resonneringen ble slått av. Da tok et kall 1,3–1,7 s og omtrent USD 0,00006 (`pr/pr-epic-4-gruppering.md`).
- **SM-2 under målet.** Mot ProtoQA ble B-cubed F1 **0,6849** (presisjon 0,9809, recall 0,5261), under målet på 0,70. 15 av 52 spørsmål falt tilbake fordi modellen teller feil fra rundt 40 ulike svar (`spec-7-2-judge-evaluation-against-protoqa.md`). Sondre foreslo resonnering. Det ga F1 0,6545 og 0,6304, og 25 og 33 spørsmål gikk over tidsgrensen, så forslaget ble forkastet. Prompten forblir versjon 1 (issue #16), og tallet rapporteres uendret. Målingen på norske svar (SM-4) er ikke kjørt.
- **KI sin rolle.** Risikoen sto merket «Unverified» i spesifikasjonen, og ingen av KI-ens tester kunne fange den. Bare et ekte kall avslørte den.

> **[Gruppa skriver]** Hva betyr SM-2 for produktet, gitt at verten retter i gjennomgangen? Hva ville dere prøvd i en promptversjon 2?

**Utfordring 3: Faglærers PRD-tilbakemelding som kom bort**

- **Problem.** Faglærer la `tilbakemelding-prd.md` på `main` 12. november. Vi så den først 23. november, etter at epic 1–4 var bygget («Glemt `git pull`», `2026-11-23-epic-2-til-5.md`).
- **Løsning.** En subagent sjekket hvert punkt mot PRD, arkitektur og kode. Tre ting manglet: et varsel om at svar kan sendes til en ekstern KI-tjeneste, en test mot prompt-injeksjon og et søk etter svartekst etter sletting. `bmad-correct-course` laget `.docs/planning-artifacts/sprint-change-proposal-2026-11-23.md`, og det som manglet ble bygget i story 5.6.
- **KI sin rolle.** Konsekvensanalysen gikk raskt, men verken mennesker eller KI hadde en rutine for å hente endringer før en ny fase.

### 3.2 Samarbeidsutfordringer

Daniel P Sarjomaa har ikke bidratt til prosjektet. Han har ingen commits, PR-er, sesjonslogger, beslutninger eller manuelle sjekker i repoet (`git shortlog -sne`, `README.md` under «Medlemmer»). Sondre Alfnes har gjort alt arbeidet, med KI, og alle de manuelle sjekkene alene, også dem som var ment for en annen person (`tests/manual/checklist.md`, runden 30. november).

Det fikk disse følgene for prosessen:

- **Ingen andre har lest koden.** Alle 17 PR-er er opprettet og merget av samme konto, uten kommentarer fra et annet gruppemedlem. Kodegjennomgangen er KI-gjennomganger.
- **Kontrollene for to personer ble gjort av én.** Anonymitetsrevisjonen skal gjøres av en som ikke sist endret koden, og F1 skal kjøres på en annen persons maskin. Sondre gjorde begge selv (`tests/manual/anonymity-audit.md`, `tests/manual/checklist.md`).
- **Reglene måtte endres.** Arbeidsreglene fra 21. november sa at et gruppemedlem merger hver PR. Fra 30. november merger KI-en selv (se 2.2), og porten før merge er dermed helt maskinell.
- **Planen regnet med to.** Epics og stories ble delt opp for to personer.
- **Lange perioder uten aktivitet.** Mellom 14. oktober og 20. november er det bare to commits fra gruppa, begge 3. november.

> **[Gruppa skriver]** Hva betydde det for arbeidet at én person gjorde alt i en gruppe på to? Ble det gjort forsøk på å fordele oppgaver? Hva skjedde mellom 14. oktober og 20. november? Skriv bare det dere selv står inne for.

### 3.3 KI-spesifikke utfordringer

Promptmalen krever at avviste og rettede KI-forslag skrives inn i gjennomgangsdelen av hver spesifikasjon (`story-prompt-mal.md`). Eksemplene under er gruppert etter hvem som fanget feilen.

**Fanget av mennesker**

- **Feil nøkkel og feil budsjett.** En `OPENROUTER_API_KEY` eksportert i skallet fra et annet prosjekt vant over `.env`, fordi Nodes `--env-file` ikke overstyrer variabler som finnes. Orkestratoren rapporterte budsjettet for feil nøkkel, og Sondre rettet det (`2026-11-23-epic-6-til-8.md`, «Feil nøkkel»).
- **Fjorårets regler skrevet inn som årets.** KI-en skrev fjorårets vekting (30/40/30) inn i `CLAUDE.md` som fakta. Faglærers tilbakemelding rettet det: i år er det 70/30 og ingen muntlig eksamen.
- **Engelsk for sensor.** Epic 10 fulgte først nettleserens `Accept-Language`, så en sensor med engelsk nettleser ville møtt en engelsk app, mens README, skjermbildene og NFR-7 beskriver en norsk. KI-en førte det opp som et åpent valg i PR-teksten, men PR #25 ble likevel merget under auto-merge-regelen, som sier at slike PR-er skal vente. Kildene viser ikke om Sondre sa ja før merge. Han bestemte samme dag at norsk alltid er standard (`pr/pr-epic-10-to-sprak.md`, `pr/pr-epic-10-norsk-standard.md`).

**Fanget av orkestratoren**

- **En rød kjøring rapportert som grønn.** I story 7.3 meldte en subagent at Postgres-kjøringen var grønn. Den hadde 14 uhåndterte rejections og exit-kode 1 (`spec-7-3-*.md`).
- **En feil påstand.** Orkestratoren skrev at «FR-7 begrenser et spill til 40 bidragsytere». `limits.ts` viste 50 lenker med fem svar hver, noe som gjorde dommerens tellefeil alvorligere.
- **Logglekkasje.** `next dev` skrev lenketokens til terminalen, fordi Next 16 logger argumentene til Server Functions som standard. Testene fanget det ikke, fordi e2e kjører `next start`. Nå feiler en test hvis loggingen skrus på igjen (`reviews/epic-2-bmad-code-review.md`, H1).

**Fanget av CI på GitHub**

CI kjørte på GitHub først 23. november og fant feil som ikke viste seg på macOS: axe målte kontrast midt i en animasjon, og ProtoQA-krediteringen brøt over to linjer med Linux-fonter (`spec-8-1-*.md`). Senere feilet `grouping.test.ts` Postgres-jobben på PR #23 og #24, men aldri lokalt. Kappløpet lå i selve testen og ble rettet der uten å svekke sjekken (commit `7762a00`).

**Fanget av gjennomgangene 24.–30. november**

Disse funnene hadde neppe et menneske sett ved å lese diffen eller klikke gjennom appen (`2026-11-29-epic-8-til-10.md`, «Hva reviewene fant»):

- **Rekkefølgefella i migrering 0016.** KI-ens spesifikasjon sa at migreringen skulle kjøres før koden ble rullet ut. `bmad-code-review` reproduserte på Postgres 17 at den gamle koden da feiler på hver innsending, og at motsatt rekkefølge også feiler. Vi migrerte og merget rett etter hverandre, og innsendingen var nede i rundt 40 sekunder (`reviews/story-8-7-bmad-code-review.md`).
- **Dobbeltklikket som mistet en lenke.** Et klikk på «Lag lenker» mens «Lag felles lenke» ventet, overskrev en lenke som bare vises én gang. Den talte mot grensen på 50, men kunne verken sees eller trekkes tilbake. Alle tre gjennomgangene fant det hver for seg.
- **Layout shift på forsiden.** Impeccable målte 0,16–0,27 på et produksjonsbygg fra 320 til 560 px. Etter rettingen var det 0 (`reviews/story-9-1-impeccable-audit.md`).
- **Engelsk tekst.** «Answering now» brøt over to linjer på TV-en så rutene hoppet, «Close answers» leste som å lukke svarene, og «Møbler og peis» var oversatt til «Furniture and chimney» (`reviews/epic-10-impeccable-audit.md`).
- **Tester som ikke kunne feile**, igjen: en samtidighetstest i 8.7 var grønn også uten låsen.

**Når agenten rørte maskinen**

- **En agent stoppet Sondres lokale server.** Den avsluttet prosesser etter navnemønster for å frigjøre porter, og traff også serveren Sondre testet på.
- **Et produktavvik som ikke var det.** En agent som tok skjermbilder til README, meldte at et demospørsmål falt tilbake med `ERROR`. Den hadde startet appen i hovedmappa, der Next lastet den ekte nøkkelen fra `.env`, og det live kallet feilet. `npm run demo`, som sensor bruker, bruker alltid lagrede avgjørelser og ble ikke berørt (`.docs/implementation-artifacts/spec-fiks-replay-fallback.md`).

**Ujevn kvalitet i gjennomgangene**

I epic 1 ga gjennomgangene per story 200 funn: 53 ble rettet og 120 avvist (`2026-11-22-epic-1.md`). Det krevde vurdering å skille ekte feil fra falske alarmer. Et forslag om å importere varselteksten inn i testen ble for eksempel avvist, fordi en slik test ikke kan fange en feil tekst (`spec-5-6-*.md`).

> **[Gruppa skriver]** Velg ett eller to av eksemplene over som dere opplevde som viktigst, og forklar hvorfor.

---

## 4. Kritisk vurdering av KI sin påvirkning

### 4.1 Fordeler med KI-assistanse

**Effektivitet og produktivitet:**

Fra 21. til 30. november ble UX, arkitektur, epics og 46 stories laget, med 871 unit- og integrasjonstester, 128 e2e-tester, 17 PR-er og en pilot i drift. Ønsker fra pilottesten ble bygget, gjennomgått og merget samme dag (PR #20, #21 og #24). Mye gikk parallelt: UX og arkitektur samtidig, tre gjennomganger per branch og flere byggeagenter i hver sin worktree.

> **[Gruppa skriver]** Hvilke oppgaver gikk mye raskere? Gikk noe tregere med KI, for eksempel på grunn av gjennomgang, retting eller bruksgrenser (én økt hadde 70 minutters pause, `2026-11-23-epic-6-til-8.md`)?

**Læring og forståelse:**

> **[Gruppa skriver]** Hva lærte dere faktisk? Kandidater: B-cubed som mål på klynger, hvorfor `created_at` bryter anonymitet, forskjellen mellom `next dev` og `next start`, og rekkefølgen mellom migrering og utrulling. Hvilke kan dere forklare uten KI?

**Kvalitet på koden:**

Arbeidsflyten ga flere lag med kontroll: tre gjennomganger per branch, CI med lint, format, typesjekk, migrasjonssjekk, tester, `judge:eval` og e2e på Node 22 og 26 og Postgres (`.github/workflows/ci.yml`), og sporing fra krav til test. I tillegg til funnene i 3.3 fant gjennomgangene at innloggingssperren kunne omgås med parallelle forsøk (`spec-1-3-*.md`), og at en angring fra en gammel fane kunne slette en avsløring verten ikke så (`reviews/epic-6-bmad-code-review.md`).

### 4.2 Begrensninger og ulemper

**Kvalitet og pålitelighet:**

Mønsteret i 3.3 er at KI-en ofte tok feil om *miljøet*: skallvariabler, `.env`, Linux-fonter, standardlogging i Next 16, rekkefølgen ved utrulling og hvilke prosesser på maskinen som var dens egne. Den tok sjelden feil om ren logikk som var godt testet. Mock-tester ga falsk trygghet, og subagenters egne rapporter måtte kontrolleres ved å kjøre sjekkene på nytt.

**Avhengighet og forståelse:**

PRD-en ble ferdigstilt på «autopilot», og UX, arkitektur og epics ble kjørt uten dialog. Faglærers refleksjonsspørsmål 1 spør hvilke delegerte valg vi selv har vurdert, for eksempel passordlengde, 14 dagers økt og 30/90 dagers sletting (`tilbakemelding-prd.md`, §7). Ingen story-prompt er skrevet av et menneske. Det menneskelige bidraget i fase 4 er dokumentert som styring og testing i piloten, ikke som kode (`2026-11-23-epic-6-til-8.md`, «Brukerens styring»; `2026-11-29-epic-8-til-10.md`).

> **[Gruppa skriver]** Ble dere for avhengige av KI? Svar på faglærers spørsmål 1: hvilke delegerte valg har dere selv vurdert, og hvordan? Er det deler av koden ingen av dere kan forklare?

**Kreativitet og problemløsning:**

> **[Gruppa skriver]** Påvirket KI deres egen kreativitet? Spillideen og tesen kom fra gruppa i september. Var det situasjoner der KI-ens forslag la føringer dere ikke ville valgt selv?

**Prosessrisiko:**

- **Tidsfordeling.** 446 av 468 commits er fra 21.–30. november. Sensorveiledningen nevner «nesten all kode lagt inn i én eller noen få commits rett før fristen» som et varseltegn. Commitene er små, men samlet i tid.
- **SM-1 ble bestått 30. november**, dagen før frysen (`tests/manual/checklist.md`). Sondre kjørte alle radene alene på piloten. Enhet, maskin og målte tider ble ikke notert.
- **Trinn 2 ble startet før trinn 1 var godkjent**, som et bevisst avvik fra PRD §6.5 (`wiki/prosjekt/beslutninger.md`, 2026-11-23). Ingen epic-retrospektiver er kjørt.

### 4.3 Sammenligning: Med og uten KI

> **[Gruppa skriver]** Deres egen vurdering. Holdepunkter: Planen var 38 stories på ni dager. Uten KI ville omfanget trolig blitt trinn 1 uten pilot, uten dommerevaluering og med færre tester. Tester og gjennomganger ble billigere, så det ble mer av dem. Feilene som krevde et menneske, handlet om kontekst: nøkkelen, faglærers tilbakemelding og hva sensor møter. Ville dere lært mer eller mindre uten KI? Ville produktet vært bedre på noe punkt?

### 4.4 Samlet vurdering

Trinn 1 er bygget, testet automatisk og har bestått SM-1. Trinn 2 er delvis levert, uten story 8.2–8.4. Kvalitetskontrollen var omfattende, men nesten helt KI-basert. Den menneskelige kontrollen er styring, testing i piloten og én manuell runde. Det som gjenstår, er vurderingen av de delegerte valgene og en ny manuell runde med notert enhet og tid. SM-2 er under målet, og SM-4 er ikke målt.

> **[Gruppa skriver]** Var KI en netto positiv eller negativ faktor? Hva er den viktigste lærdommen? Begrunn med ett konkret eksempel.

---

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

**Hvem er ansvarlig for koden når KI har bidratt?**

> **[Gruppa skriver]** Hvem er ansvarlig når 440 av 468 commits har KI som medforfatter, og PR-ene er merget uten at et annet menneske har lest dem? Står dere inne for hver linje?

**Hvordan sikrer man kvalitet når KI genererer kode?**

Tiltakene i repoet er testbare akseptkriterier med sporing i `tests/TRACE.md`, tester som kontrolleres mot at de kan bli røde, tre uavhengige KI-gjennomganger per branch, at orkestratoren kjører sjekkene selv, CI på to Node-versjoner og Postgres, og manuelle sjekker for det automatikken ikke kan måle.

**Opphavsrett og intellektuell eiendom**

ProtoQA-dataene er brukt under CC BY 4.0, med kreditering i `data/protoqa/ATTRIBUTION.md`, i README og på spillskjermen. Bare den crowdsourcede dev-fila er brukt (PRD §6.3). Kildeangivelsen sa først at settene var oversatt «by hand». Det ble rettet 24. november til at kodeassistenten oversatte. Vendrede skills har MIT- eller Apache 2.0-lisens.

> **[Gruppa skriver]** Hvem eier kode som en modell har skrevet? Gjør det noen forskjell at Anthropic står som medforfatter i git-historikken?

### 5.2 Transparens

Denne rapporten ble først skrevet som et utkast med KI (Claude Code) ut fra promptarkivet, spesifikasjonene, gjennomgangene, beslutningsloggen, sesjonsloggene og `git log`. Gruppa har deretter lest, rettet og skrevet om teksten, og de personlige og vurderende delene er skrevet av gruppa selv. *(Gruppa kan justere ordlyden, men ikke fjerne opplysningen.)*

Ellers er KI-bruken synlig i `Co-Authored-By`-linjene, i promptarkivet `prompting/` med også de korte og uformelle promptene, og i gjennomgangsdelen av hver spesifikasjon. Hull: promptene fra fase 1 er ikke arkivert, og arkivet for fase 4 består av oppsummeringer skrevet av orkestratoren.

> **[Gruppa skriver]** Bør det alltid være åpent at KI er brukt? Hva ville konsekvensene vært om dere ikke var det, i emnet og i arbeidslivet?

### 5.3 Påvirkning på læring og kompetanse

Arbeidsflyten gjorde mennesket til styrer og kontrollør: sette krav, ta beslutninger, teste i piloten og rette feil i kontekst. Kode ble ikke skrevet for hånd.

> **[Gruppa skriver]** Hvilke ferdigheter risikerer dere å ikke utvikle, for eksempel feilsøking, SQL eller React? Kunne dere bygget en liten del av Toppsvar uten KI i dag?

### 5.4 Arbeidsmarkedet

> **[Gruppa skriver]** Hvordan påvirker KI jobbene i IT, og hvilke roller blir viktigere? I prosjektet var det viktigste menneskelige bidraget å vite hva som trengs, se når KI-en tok feil om virkeligheten og ta ansvar for beslutningene. Hva betyr det for deres egen karriere?

### 5.5 Datasikkerhet og personvern

**Hvilke data delte dere med KI-verktøy?**

Claude Code hadde tilgang til hele arbeidsmappa, også den gitignorerte `.idea/`, som inneholder kildemateriale som navngir privatpersoner. Oppstartsloggen viser at agenten leste oppgavefilene der (`wiki/logg/2026-09-13-oppstart-dokumentasjon.md`). Om den leste materialet med ekte navn, er ikke dokumentert. Dommeren har i utviklingen bare fått offentlige ProtoQA-data, det oppdiktede demospillet og syntetiske testspørsmål. I piloten sendes spørsmål og svartekster til modellen når en nøkkel er satt.

**Risikoer, og hvordan de ble håndtert**

- Repoet er offentlig. Ekte navn fra `.idea/` skal aldri inn i en sporet fil, og demo- og testdata er oppdiktet (`CLAUDE.md`).
- Svarskjemaet varsler alltid at svar kan sendes til en ekstern KI-tjeneste. Kallene ber leverandøren om ikke å lagre dataene (`data_collection: "deny"`), og nøkkelen har en kredittgrense på USD 0,10 (`ARCHITECTURE-SPINE.md`).
- Spill slettes etter 30 eller 90 dager, og pilotdatabasen slettes når emnet er over (README, «Anonymitet»).
- **Hemmeligheter.** Ingen nøkler ligger i repoet. Skallnøkkelen og skjermbildeagenten som lastet `.env` (3.3) viser likevel at hemmeligheter på utviklermaskinen er innen rekkevidde når en KI-agent kjører kommandoer der.

> **[Gruppa skriver]** Hvilke data fra `.idea/`, om noen, har dere gitt KI-en, og hvordan vurderer dere det? Hva ville dere gjort annerledes med data om ekte personer?

---

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

Mappestrukturen følger arkitekturen (`src/app`, `src/server`, `src/lib`, `src/cli`), og stories og kode viser til nummererte arkitekturbeslutninger (AD-n). `ponytail` holdt endringene små, og kjente snarveier er merket med `shortcut:`. Registeret 30. november har 23 slike, alle med en utløser for når de bør oppgraderes (`reviews/ponytail-debt-2026-11-30.md`).

Utfordringene er av en annen type enn ved menneskeskrevet kode. Med 48 spesifikasjoner, 48 gjennomgangsfiler og nesten 1 000 tester er det mye å sette seg inn i. De vanskeligste feilene oppsto i grensen mellom koden og miljøet, som Next 16, axe og animasjoner, og forskjeller mellom PGlite og Postgres. KI-en fant ofte årsaken selv, men først etter at CI eller et ekte kall hadde vist symptomet.

### 6.2 Standarder og beste praksis

**Følger KI alltid beste praksis?**

Nei. En subagent foreslo å eksportere produksjonsdatabasens URL i skallet, slik at passordet havner i skallhistorikken (rettet til `read -rs`, `spec-7-5-*.md`). En test kalte `git`, slik at `npm test` ville feilet i innleveringszipen (`spec-7-4-*.md`). Verifiseringen i `sync-brief.sh` sammenlignet skriptet med seg selv og kunne aldri slå ut.

**Hvorfor validering er viktig**

Den viktigste lærdommen i repoet er at påstander må sjekkes mot en uavhengig kilde: en annen agent, CI på et annet operativsystem, et ekte API-kall eller filen selv.

**Eksempler på KI-forslag som ble avvist med begrunnelse**

Sluttstillingen kommer uten bekreftelsesdialog, selv om to gjennomganger foreslo en, fordi et feilklikk ikke koster poeng. Poengene teller opp i lagkortets egen tekstfarge i stedet for den fargen designkontrakten krevde, som ville gitt kontrast 1:1 (`wiki/prosjekt/beslutninger.md`, 2026-11-23).

### 6.3 Fremtidig utvikling

Erfaringen peker på tre ferdigheter som blir viktigere: å skrive presise krav med testbare kriterier, å bygge kontrollsløyfer rundt KI, og å forstå driftsmiljøet godt nok til å se når KI-en tar feil om det.

> **[Gruppa skriver]** Hvordan vil KI påvirke programvareutvikling fremover? Hvilke anbefalinger har dere?

---

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

Forslag med belegg i repoet. Gruppa velger 3–5:

1. **Verifiser det agenten sier.** En rød kjøring ble rapportert som grønn, og et produktavvik viste seg å være agentens eget oppsett.
2. **Mock-tester beviser ikke at integrasjonen virker.** Resonneringsproblemet ble bare oppdaget med et ekte kall.
3. **Hent endringer før hver fase.** Faglærers tilbakemelding lå på `main` i elleve dager før vi så den.
4. **En test som ikke kan bli rød, er ingen test.** Gjelder anonymitetstestene i epic 3 og samtidighetstesten i 8.7.
5. **Tenk på hvem som kjører appen.** Rekkefølgen ved migrering 0016 og standardspråket for en sensor med engelsk nettleser ble fanget av gjennomgang og vurdering, ikke av testene.

> **[Gruppa skriver]** Bekreft, stryk eller bytt ut lærdommene over, og skriv dem med egne ord.

### 7.2 Hva ville dere gjort annerledes?

Kandidater fra repoet: kjøre CI på GitHub fra første story, gjøre et ekte modellkall tidlig, vurdere de delegerte PRD-valgene selv, arbeide jevnere fra oktober til november, ta fast `git pull` før hver økt, notere enhet og tid i de manuelle sjekkene, og la agentene bruke egne porter og en egen mappe uten `.env`.

> **[Gruppa skriver]** Hva ville dere gjort annerledes? Velg det dere faktisk mener.

### 7.3 Anbefalinger

- **Effektiv bruk av KI:** en fast promptmal, avviste og rettede KI-forslag skrevet ned der de skjer, og flere uavhengige gjennomganger.
- **Fallgruver:** å stole på agentens oppsummering uten å kjøre sjekkene selv, å la KI-en ta beslutninger ingen har lest, og å glemme at miljøet er en del av programmet.
- **Beste praksis:** testbare akseptkriterier, sporing fra krav til test, en demomodus uten nøkler, små commits på en branch per epic, og et promptarkiv som føres underveis.

> **[Gruppa skriver]** Juster rådene etter egen erfaring.

### 7.4 Personlig refleksjon (individuelt)

**Sondre Alfnes:**

> **[Gruppa skriver]** Hva var din rolle? Hva lærte du om å styre en KI-orkestrator, og hva lærte du om koden? Hvilket øyeblikk endret synet ditt på KI? Hva ville du gjort annerledes?

**Daniel P Sarjomaa:**

Daniel har ikke bidratt til prosjektet og har ikke skrevet en personlig refleksjon. *(Merknad fra utkastet. Sondre kan slette den.)*

---

## 8. Vedlegg (valgfritt)

**Lenker:** repo <https://github.com/IBE160-2026/G101-alfnes-sarjomaa>, pilot <https://toppsvar.vercel.app>. Skjermbilder og diagrammer ligger i `docs-assets/` og vises i `README.md`.

**Annen relevant dokumentasjon:**

| Hva | Sti |
|---|---|
| Brief, PRD og tilbakemeldinger | `product-brief.md`, `PRD.md`, `tilbakemelding-prd.md` |
| UX, arkitektur og epics | `.docs/planning-artifacts/` |
| Spesifikasjoner, gjennomganger og sprintstatus | `.docs/implementation-artifacts/` |
| Promptarkiv og PR-tekster | `prompting/` |
| Beslutninger og sesjonslogger | `wiki/prosjekt/beslutninger.md`, `.logs/sondre-alfnes/` |
| Testsporing og manuelle sjekker | `tests/TRACE.md`, `tests/manual/` |

**Nøkkeltall per 30. november:**

| Hva | Tall |
|---|---|
| Commits | 468: 462 fra gruppa (alle fra Sondre Alfnes), 6 fra faglærer. 440 med KI som medforfatter |
| Pull requests | 17 merget |
| Stories | 46 av 49 ferdige, epic 1–10. Story 8.2–8.4 ikke bygget |
| Tester | 871 unit og integrasjon (pluss 1 hoppet over), 128 e2e |
| SM-1 | Bestått 30. november, kjørt av én person |
| SM-2 | B-cubed F1 0,6849 (mål 0,70) |
| SM-3 | Anonymitetsrevisjon «pass» 30. november, én person i begge roller |
| SM-4 | Ikke kjørt, flyttet til trinn 2 |
| Snarveier | 23 `shortcut:`-kommentarer |

---

**Ordantall:** [Ca. antall ord, oppdateres når gruppa har skrevet sine deler]

**Forventet lengde:** 3000-5000 ord (avhengig av gruppestørrelse og prosjektets kompleksitet)
