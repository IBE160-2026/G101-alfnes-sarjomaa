# Refleksjonsrapport - Programmering med KI


## 1. Gruppeinformasjon

**Gruppenavn:** G101 – Claudeception (repo `IBE160-2026/G101-alfnes-sarjomaa`)

**Gruppemedlemmer:**

- Sondre Alfnes - studentnummer og e-post står i utgaven som er levert i Canvas
- Daniel P Sarjomaa

**Dato:** 01.12.2026

---

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

Jeg har laget **Toppsvar**, et festspill i Family Feud-stil der verten lager spørsmålene om sin egen gjeng (`README.md`, `product-brief.md`). Verten skriver spørsmål og deler ut lenker. Deltakerne svarer anonymt i fritekst på mobilen. Når innsamlingen stenges, grupperer en språkmodell («dommeren») like svar, som «Ullsokker», «ullsokker» og «ullsokkar». Verten retter grupperingene, og gjengen spiller om topplistene på en delt TV-skjerm.

Tesen i PRD-en er *dommeren foreslår, verten bestemmer* (`PRD.md`, §1). Tre krav styrte de tekniske valgene: **anonymitet** (FR-11 til FR-13), **ingen nøkkel** for sensor (FR-30 til FR-32) og **deling i trinn 1 og 2** etter faglærers råd.

### 2.2 Arbeidsmetodikk

**Hvordan fordelte dere oppgaver?**

Alle commits fra gruppa, over 500, er mine. De 6 andre er faglærers filer (`git shortlog -sne`). Alle 20 pull requests (#1–#9 og #19–#29) er opprettet og merget av samme konto (`gh pr list --state merged`). Se 3.2.

En vanlig økt startet med at jeg skrev en lang prompt til hovedorkestratoren. Mens den jobbet, gikk jeg gjennom koden fra forrige runde og testet den i piloten. Når den var ferdig, leste jeg oppsummeringen og planene og diskuterte dem med den før neste steg. Mye av arbeidet mitt synes derfor ikke i git: lesing, testing og samtalene om hva som skulle bygges.

**Hvilke verktøy brukte dere for samarbeid?**

Git og GitHub, med dokumentasjon på `main` og én branch og én PR per epic fra 21. november, fordi sensorveiledningen nevner «branches, pull requests, issues» (`wiki/kurs/sensorveiledning-del-1.md`). KI-en committet lokalt i små biter med norske meldinger, og jeg pushet. Beslutninger står i `wiki/prosjekt/beslutninger.md`, sesjonslogger i `.logs/sondre-alfnes/`, og de åpne punktene før frysen ble lagt inn som GitHub Issues #10–#18. Sju av dem ble lukket 30. november.

Jeg prøvde å nå Daniel på Discord, på Snapchat og ved å møte ham fysisk, men han deltok ikke i arbeidet. Det ble derfor ingen samarbeidskanal i praksis.

**Hvordan brukte dere KI-verktøy i prosessen?**

I fase 1–2 brukte jeg Claude Code interaktivt med `bmad-product-brief` og `bmad-prd`. I fase 3–4 delegerte én orkestrator (Claude Opus 5.5 i Claude Code) arbeidet til subagenter:

- En byggeagent per story, på egen branch, som først lastet `ponytail` og, for brukergrensesnitt, `impeccable` (`prompting/fase-4-implementering/story-prompt-mal.md`).
- Orkestratoren kjørte lint, typesjekk og testene selv, «i stedet for å stole på agentens rapport» (`2026-11-22-epic-1.md`).
- Etter hver branch kjørte `bmad-code-review`, `ponytail-review` og `impeccable` parallelt, før én opprettingsrunde, CI og merge (`2026-11-29-epic-8-til-10.md`).

### 2.3 Teknologi og verktøy

Valgene er begrunnet i `.docs/planning-artifacts/architecture/ARCHITECTURE-SPINE.md`.

- **Frontend:** Next.js 16.4.6, React 19.3.1, TypeScript 6.0.3 og Tailwind CSS 4.3.5.
- **Backend:** Server Actions, Drizzle ORM, zod og egen innlogging med scrypt.
- **Database:** PGlite lokalt, Neon i Frankfurt i piloten og Postgres 17 i CI.
- **KI-verktøy:** Claude Code med Opus 5.5. Dommeren kaller `deepseek/deepseek-v4.1-flash` gjennom OpenRouter, eller lagrede avgjørelser uten nøkkel.
- **Andre verktøy:** BMAD Method v6.12.0, Vitest, Playwright med axe-core, GitHub Actions og Vercel.

### 2.4 Utviklingsfaser

Arbeidet fulgte BMAD fase for fase.

**Fase 1: Planlegging**

- **Brief (september).** Ideen kom fra et ekte innflyttingsselskap (`wiki/prosjekt/beslutninger.md`, 2026-09-13), og briefen ble levert 14. september.
- **Revisjon og PRD (oktober).** Etter faglærers tilbakemelding 6. oktober ble omfanget delt i trinn 1 og 2. PRD-en ble satt til `status: final` 13. oktober med 33 FR-er, 8 NFR-er og suksessmålene SM-1 til SM-7. Den siste prompten i PRD-fasen ga KI-en de gjenværende valgene, og den satte PRD-en til `final` 13. oktober (PRD §11, `prompting/fase-2-planlegging/`). PRD-en ble likevel ikke stående: den har 69 senere endringsmerknader, mange av dem etter mine innspill fra pilottestingen i november.
- **UX, arkitektur og epics (21.–22. november).** Jeg lå etter kullet (`wiki/kurs/tidsplan.md`). `bmad-ux` og `bmad-architecture` kjørte som to parallelle subagenter som ikke stilte spørsmål underveis, med bindende føringer for stacken (`prompting/fase-3-arkitektur/2026-11-21-ux-og-arkitektur-headless.md`). Resultatet ble designkontrakten, 24 arkitekturbeslutninger og 8 epics med 38 stories, delt opp for «ni dager og to personer» (`prompting/fase-3-arkitektur/2026-11-21-epics-og-stories.md`).

**Fase 2: Utvikling**

Implementeringen skjedde 22.–30. november i PR #2–#9 og #19–#26. 46 av 49 stories er ferdige, og story 8.2–8.4 (trinn 2) er ikke bygget (`.docs/implementation-artifacts/sprint-status.yaml`).

Story 8.5–8.11, 9.1, 9.2 og epic 10 sto ikke i planen. De kom av at jeg testet piloten 24., 25. og 29. november og skrev korte ønsker tilbake: egen TV-visning og vertsvisning med fasit, én felles lenke som kan deles i en gruppechat, flere verktøy i gjennomgangen, en ny forside og hele appen på norsk og engelsk (`2026-11-29-epic-8-til-10.md`).

Testene vokste fra 387 unit- og integrasjonstester og 81 e2e-tester etter epic 2 til 873 og 128 ved innleveringen.

---

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

**Utfordring 1: Anonymitet som må bevises, ikke bare påstås**

- **Problem.** Ingenting skal koble et svar til en lenke eller et tidspunkt etter stenging (FR-11 til FR-13).
- **Løsning.** Stengingen anonymiserer (AD-7 til AD-10): lenkehashene slettes, svarene får en tilfeldig nøkkel, og tabellen ryddes med `VACUUM FULL`. Gjennomgangen av epic 3 fant tre tester som ville vært grønne uten beskyttelsen (`reviews/epic-3-bmad-code-review.md`).
- **KI sin rolle.** KI-en skrev både skjemaet og testene, og bommet begge steder. Faglærer spurte hvordan jeg har kontrollert at et KI-generert skjema oppfyller FR-12 og FR-13 (`tilbakemelding-prd.md`, §7). Den manuelle revisjonen (`tests/manual/anonymity-audit.md`) ga «pass» 30. november, men jeg hadde begge rollene og var også forfatter av siste endring i de reviderte stiene, så kravet om en uavhengig revisor ble ikke oppfylt.

Svaret på faglærers spørsmål er at jeg ikke stolte på testene alene. I revisjonen leste jeg databasen direkte og gikk gjennom stegene i stengingen ett for ett. Flere av operasjonene KI-en hadde gjort, gjorde jeg også manuelt, både for å forstå dem og for å kunne kontrollere dem. Da kunne jeg også endre spørringene selv og se hva som lå igjen. Jeg er rundt 8 av 10 sikker på at anonymiteten holder. Selve anonymiseringen ved stenging er testet og kontrollert. Det som trekker ned, er slettingen etter oppbevaringsfristen: skriptet sletter alt det skal, men det avhenger av at Vercel Cron eller en vert som åpner appen faktisk utløser det. Da en KI-gjennomgang av hele innleveringen 1. desember påpekte at første revisjon tok dumpen først etter låsing, ble revisjonen kjørt på nytt 1. desember med dump rett etter stenging (`tests/manual/anonymity-audit.md`, «Revisjon 2»). Den fant ingen kobling til lenke, person, tid eller rekkefølge. Men fram til brettet låses, kan antallet svar per spørsmål koble et svarsett svakt på tvers av spørsmål. Det krever tilgang til databasen og vises ikke på vertens skjermer. README beskrev dette allerede som grense 4, og nå står det også i PRD-en som en kjent grense.

**Utfordring 2: Dommeren, fra mock-tester til ekte modell**

- **Problem.** Testene bruker en mock-dommer (NFR-3), og det første ekte kallet i story 4.4 ga tomt svar fordi resonneringen brukte opp alle tokens (`reviews/epic-4-bmad-code-review.md`).
- **Løsning.** Resonneringen ble slått av, og et kall tok da 1,3–1,7 s (`pr/pr-epic-4-gruppering.md`).
- **SM-2 under målet.** Mot ProtoQA ble B-cubed F1 **0,6849** (presisjon 0,9809, recall 0,5261), under målet på 0,70. 15 av 52 spørsmål falt tilbake fordi modellen teller feil fra rundt 40 ulike svar (`spec-7-2-judge-evaluation-against-protoqa.md`). Jeg foreslo resonnering. Det ga F1 0,6545 og 0,6304, og 25 og 33 spørsmål gikk over tidsgrensen, så forslaget ble forkastet. Prompten forblir versjon 1 (issue #16), og tallet rapporteres uendret. Målingen på norske svar (SM-4) er ikke kjørt.
- **KI sin rolle.** Bare et ekte kall kunne avsløre risikoen.

I piloten var ikke dette et stort problem. Dommeren tar de viktigste sammenslåingene og slår nesten aldri sammen feil, og verten har uansett kontrollen i gjennomgangen. En dommer som lar for mye stå hver for seg, er lettere å rette enn en som slår sammen svar som ikke hører sammen. For å forbedre den ville jeg først skaffet mer data, særlig ekte norske svar, slik at jeg kunne lage et eget evalueringssett. Med det kunne jeg forbedret prompten steg for steg og testet andre modeller mot samme sett. Det er likevel trolig for omfattende for dette prosjektet, og derfor ble prompten stående.

**Utfordring 3: Faglærers PRD-tilbakemelding som kom bort**

- **Problem.** Faglærer la `tilbakemelding-prd.md` på `main` 12. november. Jeg så den først 23. november, etter at epic 1–4 var bygget («Glemt `git pull`», `2026-11-23-epic-2-til-5.md`).
- **Løsning.** En subagent sjekket hvert punkt mot PRD, arkitektur og kode og fant tre mangler, som ble bygget i story 5.6 (`.docs/planning-artifacts/sprint-change-proposal-2026-11-23.md`).
- **KI sin rolle.** Konsekvensanalysen gikk raskt, men ingen hadde en rutine for å hente endringer før en ny fase.

### 3.2 Samarbeidsutfordringer

Daniel P Sarjomaa har ikke bidratt til prosjektet. Han har ingen commits, PR-er, sesjonslogger, beslutninger eller manuelle sjekker i repoet (`git shortlog -sne`, `README.md` under «Medlemmer»). Jeg har gjort alt arbeidet, med KI, og alle de manuelle sjekkene alene, også dem som var ment for en annen person (`tests/manual/checklist.md`, runden 30. november).

Følgene for prosessen:

- **Kontrollene for to personer ble gjort av én.** Anonymitetsrevisjonen skal gjøres av en som ikke sist endret koden, og F1 skal kjøres på en annen persons maskin. Jeg gjorde begge selv (`tests/manual/anonymity-audit.md`, `tests/manual/checklist.md`).
- **Reglene måtte endres.** Fra 30. november merger KI-en selv i stedet for et gruppemedlem, så porten før merge er helt maskinell.
- **Lange perioder uten aktivitet.** Mellom 14. oktober og 20. november har gruppa bare to commits.

Jeg tok kontakt med Daniel flere ganger, både på Discord og ansikt til ansikt, men det ble tidlig klart at jeg kom til å gjøre prosjektet alene. Uten en partner var det vanskeligere å holde seg strukturert, og de vanskelige valgene ble enda vanskeligere når det ikke var noen å diskutere dem med. Jeg mener jeg klarte å holde en viss struktur, men prosjektet hadde blitt bedre med en partner. Det som hjalp, var venner og kjæresten min, som stilte opp på pilottestene og ga ærlig, konstruktiv kritikk.

Pausen mellom 14. oktober og 20. november hadde flere grunner. Claude koster penger, og da abonnementet var brukt opp, måtte jeg spare og planlegge når jeg kunne jobbe med KI-en. I tillegg hadde jeg deltidsjobb og andre emner. Tiden ble likevel brukt: jeg har tenkt på denne ideen lenge, før emnet startet, og brukte ukene på å snakke om prosjektet og skrive notater om hvordan jeg ville gå fram i fase 3 og 4.

### 3.3 KI-spesifikke utfordringer

Eksemplene er gruppert etter hvem som fanget feilen.

**Fanget av mennesker**

- **Feil nøkkel og feil budsjett.** En `OPENROUTER_API_KEY` eksportert i skallet fra et annet prosjekt vant over `.env`, fordi Nodes `--env-file` ikke overstyrer variabler som finnes. Orkestratoren rapporterte budsjettet for feil nøkkel, og jeg rettet det (`2026-11-23-epic-6-til-8.md`, «Feil nøkkel»).
- **Engelsk for sensor.** Epic 10 fulgte først nettleserens `Accept-Language`, så en sensor med engelsk nettleser ville møtt en engelsk app, mens README, skjermbildene og NFR-7 beskriver en norsk. KI-en førte det opp som et åpent valg i PR-teksten, men PR #25 ble likevel merget under auto-merge-regelen, som sier at slike PR-er skal vente. Jeg hadde ikke sagt ja før merge. Jeg bestemte samme dag at norsk alltid er standard (`pr/pr-epic-10-to-sprak.md`, `pr/pr-epic-10-norsk-standard.md`).

**Fanget av orkestratoren**

- **En rød kjøring rapportert som grønn.** I story 7.3 meldte en subagent grønn Postgres-kjøring. Den hadde 14 uhåndterte rejections og exit-kode 1 (`spec-7-3-*.md`).
- **Logglekkasje.** `next dev` skrev lenketokens til terminalen. Nå feiler en test hvis loggingen skrus på igjen (`reviews/epic-2-bmad-code-review.md`).

**Fanget av gjennomgangene 24.–30. november**

Disse funnene hadde neppe et menneske sett ved å lese diffen (`2026-11-29-epic-8-til-10.md`):

- **Rekkefølgefella i migrering 0016.** KI-ens spesifikasjon sa at migreringen skulle kjøres før koden ble rullet ut. `bmad-code-review` reproduserte på Postgres 17 at den gamle koden da feiler på hver innsending, og at motsatt rekkefølge også feiler. Jeg migrerte og merget rett etter hverandre, og innsendingen var nede i rundt 40 sekunder (`reviews/story-8-7-bmad-code-review.md`).
- **Layout shift på forsiden.** Impeccable målte 0,16–0,27 på smale skjermer, og 0 etter rettingen (`reviews/story-9-1-impeccable-audit.md`).

**Når agenten rørte maskinen**

- **En agent stoppet min lokale server.** Den avsluttet prosesser etter navnemønster for å frigjøre porter, og traff også serveren jeg testet på.
- **Et produktavvik som ikke var det.** En skjermbildeagent startet appen med den ekte nøkkelen fra `.env` og meldte en feil som ikke finnes i `npm run demo` (`spec-fiks-replay-fallback.md`).

**Ujevn kvalitet i gjennomgangene**

I epic 1 ga gjennomgangene 200 funn: 53 ble rettet og 120 avvist (`2026-11-22-epic-1.md`).

For meg var to av eksemplene viktigst. De falske alarmene i epic 1 slukte mye kontekst og tid, fordi hvert funn måtte vurderes før det kunne avvises. Det var likevel verdt det, fordi de samme gjennomgangene fant de ekte feilene og rettet dem. Forsiden som hoppet var viktig av en annen grunn: det skal fungere visuelt, ellers går det utover brukeropplevelsen, og den feilen hadde jeg ikke sett på min egen skjerm.

En feil som ikke står over, gjaldt kontekst. I lange økter, og særlig etter at samtalen ble komprimert, glemte KI-en detaljer vi allerede hadde bestemt. Jeg måtte ofte be den lese wikien på nytt, og da fant den også flere ting i dokumentasjonen som var utdatert.

---

## 4. Kritisk vurdering av KI sin påvirkning

### 4.1 Fordeler med KI-assistanse

**Effektivitet og produktivitet:**

Fra 21. til 30. november ble 46 stories bygget og merget, og ønsker fra pilottesten ble bygget og merget samme dag (PR #20, #21 og #24).

Det som gikk raskest, var selve byggingen etter at PRD-en var ferdig. Da var kravene klare, og KI-en kunne gjøre story etter story. Det som gikk tregest, var planleggingen fram til PRD-en og helheten i produktet. Der måtte jeg tenke gjennom alle kanttilfellene selv, og det kunne ikke KI-en gjøre raskere for meg.

**Læring og forståelse:**

Jeg kan forklare alle fire uten KI: B-cubed som mål på hvor godt dommeren grupperer, hvorfor et `created_at`-felt kan avsløre hvem som svarte, forskjellen mellom `next dev` og `next start`, og hvorfor rekkefølgen mellom migrering og utrulling betyr noe. Det jeg mener var viktigere å lære, er det praktiske: hvordan Next.js brukes sammen med en database, og hvor grensen går mellom logikk på serveren og logikk i nettleseren.

**Kvalitet på koden:**

Arbeidsflyten ga tre gjennomganger per branch, CI på Node 22 og 26 og Postgres (`.github/workflows/ci.yml`), og sporing fra krav til test.

### 4.2 Begrensninger og ulemper

**Kvalitet og pålitelighet:**

Mønsteret i 3.3 er at KI-en ofte tok feil om *miljøet* og sjelden om godt testet logikk. Mock-tester ga falsk trygghet, og subagentenes rapporter måtte kontrolleres.

**Avhengighet og forståelse:**

De siste detaljvalgene i PRD-en ble delegert til KI-en 13. oktober, og jeg vurderte dem først senere (se under). UX, arkitektur og epics ble kjørt av KI-agenter som ikke stilte spørsmål underveis, men ut fra detaljerte prompter, og arkitekturen ble diskutert i flere samtaler før og etter. Jeg leste også de første utkastene. Faglærers refleksjonsspørsmål 1 spør hvilke delegerte valg jeg selv har vurdert, for eksempel passordlengde, 14 dagers økt og 30/90 dagers sletting (`tilbakemelding-prd.md`, §7). Ingen story-prompt er skrevet av et menneske. Det menneskelige bidraget i fase 4 er dokumentert som styring og testing i piloten, ikke som kode (`2026-11-23-epic-6-til-8.md`, «Brukerens styring»; `2026-11-29-epic-8-til-10.md`).

For å fullføre hele oppgaven alene på dette nivået var jeg ganske avhengig av KI, rundt 7 eller 8 av 10. Til faglærers spørsmål: jeg har vurdert de delegerte valgene selv, som passordlengden, de 14 dagene en innlogging varer og slettingen etter 30 og 90 dager, og diskutert dem lenge med KI-en før jeg godtok dem. Det finnes filer jeg ikke har lest linje for linje. Jeg prioriterte å forstå hvordan testene er bygget og hvordan arkitekturen henger sammen, slik at jeg kan forklare det meste av løsningen og vet hvor jeg skal lete når noe feiler.

**Kreativitet og problemløsning:**

Spillideen og tesen var mine, og KI-en endret dem ikke. Men selv med en detaljert plan fikk jeg ikke alltid det jeg så for meg. Et eksempel er TV-visningen: den var ikke med i KI-ens første versjon, og da den kom med, viste den altfor mye informasjon på skjermen. Den måtte jeg justere mye selv. UX-delen fungerte derimot godt: med en detaljert prompt og UI/UX-skillene gjorde KI-en en god jobb som jeg bygde videre på.

**Prosessrisiko:**

**SM-1 ble bestått 30. november**, dagen før frysen (`tests/manual/checklist.md`). Jeg kjørte alle radene alene på piloten. Enhet, maskin og målte tider ble ikke notert.

### 4.3 Sammenligning: Med og uten KI

Uten KI tror jeg at jeg kunne laget en lignende prototype på samme tid, men med et mye enklere brukergrensesnitt, langt mindre kode og mye mindre robusthet. Med KI ble tester og gjennomganger så billige at det ble mange flere av dem, og det er hovedgrunnen til at løsningen tåler mer. Feilene som krevde et menneske, handlet nesten alltid om kontekst: nøkkelen i `.env`, faglærers tilbakemelding og hva sensor faktisk møter. Jeg ville trolig lært mer om detaljene i koden uten KI, men mindre om arkitektur, testing og helheten i et ekte produkt.

### 4.4 Samlet vurdering

Trinn 1 er bygget, testet automatisk og har bestått SM-1. Trinn 2 er delvis levert.

KI var klart positivt for prosjektet. På en skala fra 1 til 10 gir jeg den 8 brukt uten verktøy og struktur, og 10 når den får riktige verktøy, nok informasjon og et godt samarbeid. Uten KI kunne jeg laget en enklere prototype (se 4.3), men aldri noe med samme omfang, testdekning og robusthet alene på denne tiden. Tallet 10 betyr ikke at resultatet er feilfritt: dommeren er under målet sitt, SM-4 er ikke målt, og nesten all kontroll er gjort av KI.

Den viktigste lærdommen er at jeg må være med i hele prosessen, og at KI-en må få god informasjon, en fast arbeidsflyt, struktur og verktøy. Et eksempel er standardspråket. KI-en bygde engelsk og norsk slik at appen fulgte nettleserens språk, noe som er vanlig praksis. Men en sensor med engelsk nettleser ville da møtt en annen app enn den README og skjermbildene viser. Det kunne ingen test fange, fordi feilen lå i hvem som skal bruke appen, ikke i koden. Valget om at norsk alltid er standard måtte tas av meg (`wiki/prosjekt/beslutninger.md`, 30. november).

---

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

**Hvem er ansvarlig for koden når KI har bidratt?**

Ansvaret er mitt. Jeg var alene, så det finnes ingen andre å dele det med, og KI-en kan ikke stå ansvarlig for noe. Jeg leste over PR-ene og brukte gjennomgangsskillene til å diskutere funnene før jeg godtok dem. Det er ikke det samme som at et annet menneske har lest koden, men jeg står inne for løsningen og for valgene som ble tatt.

**Hvordan sikrer man kvalitet når KI genererer kode?**

Med akseptkriterier sporet i `tests/TRACE.md`, tester som må kunne bli røde, tre KI-gjennomganger per branch, CI og manuelle sjekker.

**Opphavsrett og intellektuell eiendom**

ProtoQA-dataene er brukt under CC BY 4.0, med kreditering i `data/protoqa/ATTRIBUTION.md`. Kildeangivelsen sa først feilaktig at settene var oversatt «by hand».

Jeg mener at jeg eier koden, fordi jeg har styrt den, forstått det meste av den og tatt beslutningene. Samtidig var Claude en helt nødvendig del av prosjektet, og det er riktig at det synes i historikken. Medforfatterlinjen sier hvem som skrev, ikke hvem som eier.

### 5.2 Transparens

Denne rapporten ble først skrevet som et utkast med KI (Claude Code) ut fra promptarkivet, spesifikasjonene, gjennomgangene, beslutningsloggen, sesjonsloggene og `git log`. De personlige og vurderende delene bygger på mine egne svar i et intervju med KI-en: den stilte spørsmål, jeg svarte med stikkord, og den formulerte teksten. Jeg har lest, rettet og godkjent alt, og meningene er mine.

Ellers synes KI-bruken i `Co-Authored-By`-linjene, i `prompting/` og i hver spesifikasjon. Promptene fra fase 1 er ikke arkivert, og arkivet for fase 4 er oppsummeringer fra orkestratoren.

Ja, det bør alltid være åpent, både i emnet og i en jobb, og det gjelder begge veier. Når KI-en gjør feil, må det gå an å se hvor feilen kom fra, og når den gjør en bedre jobb enn et menneske, er det like viktig å si det. Skjuler man KI-bruken, tar man æren eller skylden for noe man ikke har gjort selv.

### 5.3 Påvirkning på læring og kompetanse

Arbeidsflyten gjorde mennesket til styrer og kontrollør. Kode ble ikke skrevet for hånd.

Den ferdigheten jeg er mest redd for å miste, er manuell feilsøking. Samtidig er det den delen som tar mest tid for hånd, så det er der KI-en sparer mest. Jeg kunne bygget en liten del av Toppsvar uten KI i dag, for eksempel svarskjemaet med lagring, men det ville blitt en veldig enkel versjon.

### 5.4 Arbeidsmarkedet

Jeg tror KI gjør det viktigere at alle i IT kan bruke den. Det blir mer konkurranse og flere selskaper, og den som ikke henger med, blir tatt igjen. I prosjektet var det viktigste menneskelige bidraget å vite hva som trengs, se når KI-en tok feil om virkeligheten og ta ansvar for beslutningene. For min egen karriere betyr det at jeg må kunne både vanlig koding og agentisk koding. Jeg har hørt påstanden om at en junior med KI jobber dobbelt så raskt, mens en senior med god agentisk arbeidsflyt jobber åtte ganger så raskt, og den stemmer med følelsen min. Forskningen jeg fant, peker likevel delvis motsatt vei. I tre felteksperimenter med nesten 5 000 utviklere økte Copilot antall fullførte pull requests med 26 %, og de minst erfarne fikk mest ut av det (Cui mfl., 2025). I et kontrollert forsøk fra METR (2025) brukte erfarne utviklere i kodebaser de kjente godt 19 % *lengre* tid med KI, selv om de selv trodde de var raskere. Begge studiene brukte eldre verktøy enn agentene i dette prosjektet. De viser likevel at gevinsten avhenger av oppgaven og av hvor godt man kjenner koden, og at min egen opplevelse av fart ikke er et godt mål.

### 5.5 Datasikkerhet og personvern

**Hvilke data delte dere med KI-verktøy?**

Claude Code hadde tilgang til hele arbeidsmappa, også den gitignorerte `.idea/`, som inneholder kildemateriale som navngir privatpersoner. Oppstartsloggen viser at agenten leste oppgavefilene der (`wiki/logg/2026-09-13-oppstart-dokumentasjon.md`). Jeg ga også KI-en svarene fra husfesten, som er materiale med ekte navn. De som svarte, ga samtykke til at svarene ble brukt i prosjektet, men svarene ble ikke anonymisert først, og de ble sendt til Anthropic i USA. Neste gang ville jeg anonymisert dem før KI-en fikk dem. Dommeren har i utviklingen bare fått offentlige ProtoQA-data, det oppdiktede demospillet og syntetiske testspørsmål. I piloten sendes spørsmål og svartekster til modellen når en nøkkel er satt.

**Risikoer, og hvordan de ble håndtert**

- Repoet er offentlig, så ekte navn holdes utenfor, og demo- og testdata er oppdiktet.
- Svarskjemaet varsler alltid at svar kan sendes til en ekstern KI-tjeneste. Kallene ber leverandøren om ikke å lagre dataene, og nøkkelen har en kredittgrense på USD 0,10.
- Spill slettes etter 30 eller 90 dager, og pilotdatabasen når emnet er over (README, «Anonymitet»).

**Anonymitet i en liten vennegjeng.** Den tekniske anonymiteten hindrer at et svar kan kobles til en lenke eller en person, men den kan ikke skjule skrivestil. Blant ti venner kan et ordvalg eller en dialekt avsløre hvem som skrev hva, og svarene vises på TV-en. README sier dette rett ut (grense 1). Jeg mener det er akseptabelt for et vennlig selskapsspill, fordi verten går gjennom alle svar før spillet og kan forkaste et svar som ikke bør vises. Ansvaret for det sosiale ligger altså hos verten, ikke i koden.

**Rettferdighet for dialekt og nynorsk.** Dommeren kan legge «ullsokkar» og «ullsokker» i hver sin gruppe. Da får den som svarer på dialekt eller nynorsk færre poeng for det samme svaret. Testen på ekte norske svar (SM-4) ble ikke kjørt, så jeg vet ikke hvor ofte det skjer. For meg er det viktigste at grupperingen blir riktig, og der har verten siste ord: gjennomgangen finnes nettopp for å rette det dommeren bommer på. En dommer som slår sammen for lite, er lettere å rette enn en som slår sammen feil, og målingen viser at den sjelden slår sammen feil (presisjon 0,98).

Det jeg tar med meg, er at anonymisering må skje før data når KI-en, ikke etterpå. Alt Claude Code leser, sendes til Anthropic i USA. Med data om ekte personer ville jeg derfor holdt dem utenfor mappa KI-en jobber i, eller anonymisert dem først.

---

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

Koden viser til arkitekturbeslutningene (AD-n), og 23 kjente snarveier er merket med `shortcut:` (`reviews/ponytail-debt-2026-11-30.md`).

Med 48 spesifikasjoner, over 50 gjennomgangsfiler og nesten 1 000 tester er det mye å sette seg inn i.

Er KI-skrevet kode like lett å forstå som menneskeskrevet? Her var det for det meste det. `ponytail` holdt hver endring liten og uten abstraksjoner ingen hadde bedt om, og det gjorde koden lettere å lese enn jeg ventet. Unntaket viser hva som skjer når det ikke holdes igjen. `src/components/ReviewGroups.tsx` vokste story for story til 926 linjer, med én komponent på rundt 660 linjer og 25 hooks. Hver endring var rimelig, men ingen av dem tok ansvar for helheten. En KI som bygger én story om gangen, rydder ikke av seg selv.

Jeg ville vært komfortabel med å vedlikeholde Toppsvar om ett år. Det som gjør det mulig, er sporet KI-en etterlot: spesifikasjonene sier hvorfor koden er som den er, `tests/TRACE.md` kobler hvert krav til testene, og testene feiler når noe brytes. Det som bekymrer meg, er last. Appen er aldri lasttestet utover grensene i PRD-en (50 lenker og 20 spørsmål), og jeg vet ikke hvordan databasen på gratisnivået oppfører seg med mange spill samtidig.

### 6.2 Standarder og beste praksis

**Følger KI alltid beste praksis?**

Nei. En subagent foreslo å eksportere produksjonsdatabasens URL i skallet, slik at passordet havner i skallhistorikken (`spec-7-5-*.md`). Next 16 logger argumentene til Server Functions som standard, og KI-en visste ikke det, så lenketokens havnet i terminalen (3.3). Allerede i starten var jeg uenig med KI-en om arkitekturen, fordi noen av forslagene virket utdaterte eller tyngre enn det et lite selskapsspill trenger. Det var en grunn til at jeg gikk flere runder før vi ble enige.

**Hvorfor validering er viktig**

Påstander må sjekkes mot en kilde utenfor KI-en: CI på et annet operativsystem, et ekte API-kall eller en test i piloten.

Den største svakheten i kontrollen min er at KI sjekket KI. Alle tre gjennomgangene, `bmad-code-review`, `ponytail-review` og `impeccable`, ble kjørt av samme modellfamilie som skrev koden, og fra 30. november merget KI-en selv når gjennomgangen sa «Ship». Rapportens egne tall viser hva det betyr. I epic 1 ble 120 av 200 funn avvist som falske alarmer, tester som ikke kunne feile slapp gjennom to ganger, og én gang ble en rød kjøring rapportert som grønn. Gjennomgangene fant mange ekte feil, men de deler blindsonene til modellen som skrev koden. Jeg kompenserte på tre måter: jeg leste funnene selv før de ble godtatt, jeg testet i piloten, og CI kjørte på Linux og Postgres, som oppfører seg annerledes enn Mac-en min. `ponytail-review` hadde jeg også brukt i andre prosjekter og i deltidsjobben, så jeg visste hva den pleier å fange og hva den overser. Det er likevel ikke det samme som at et annet menneske har lest koden.

**Eksempler på KI-forslag som ble avvist med begrunnelse**

Sluttstillingen kommer uten bekreftelsesdialog, selv om to gjennomganger foreslo en, fordi et feilklikk ikke koster poeng. Poengene teller i lagkortets tekstfarge, fordi fargen designkontrakten krevde, ga kontrast 1:1.

### 6.3 Fremtidig utvikling

Tre ferdigheter blir viktigere: presise krav, kontrollsløyfer rundt KI og forståelse av driftsmiljøet.

Jeg tror KI vil endre programvareutvikling mye, fordi kappløpet mellom KI-selskapene går så fort. Det blir viktig å kunne agentisk koding. Mitt viktigste råd er å lære seg å bruke skills, altså ferdige arbeidsflyter og regler som KI-en følger, og å prøve nye verktøy og arbeidsmåter i stedet for å bli stående i én.

---

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer


1. **Verifiser det agenten sier.** En rød kjøring ble rapportert som grønn.
2. **Mock-tester beviser ikke at integrasjonen virker.** Resonneringsproblemet ble bare oppdaget med et ekte kall.
3. **Hent endringer før hver fase.** Faglærers tilbakemelding lå på `main` i elleve dager før jeg så den.
4. **En test som ikke kan bli rød, er ingen test.** Det gjaldt anonymitetstestene og samtidighetstesten i 8.7.
5. **Tenk på hvem som kjører appen.** Rekkefølgen ved migrering 0016 og standardspråket ble ikke fanget av testene.

Jeg står inne for alle fem. Til dem legger jeg én til: **gi KI-en kontekst.** De fleste gangene jeg kranglet med KI-en, var det fordi den ikke visste nok om det jeg hadde i hodet, ikke fordi den var dårlig.

### 7.2 Hva ville dere gjort annerledes?

- **Tekniske valg:** kjøre CI på GitHub fra første story, fordi flere feil viste seg først på Linux.
- **Bruk av KI:** la agentene bruke egne porter og en egen mappe uten `.env`, slik at de ikke kan stoppe serveren min eller bruke den ekte nøkkelen ved et uhell.
- **Samarbeid og organisering:** samle mye mer informasjon om hva jeg vil ha før KI-en begynner, med detaljer, skisser og diagrammer.

### 7.3 Anbefalinger

- **Effektiv bruk av KI:** en fast promptmal, avviste KI-forslag skrevet ned der de skjer, og minst én gjennomgang som ikke er KI.
- **Fallgruver:** å stole på agentens oppsummering uten å kjøre sjekkene selv, og å glemme miljøet.
- **Beste praksis:** testbare akseptkriterier, en demomodus uten nøkler og et promptarkiv som føres underveis.

Fra min egen erfaring vil jeg legge til tre råd: lær deg å bruke skills, gi KI-en mer kontekst enn du tror den trenger, og prøv nye verktøy og arbeidsmåter.

### 7.4 Personlig refleksjon (individuelt)

**Sondre Alfnes:**

Rollen min var en blanding av produkteier, orkestrator og kontrollør, og i planleggingen nesten som en teknisk leder. Jeg gikk mange runder med Claude før vi ble enige om arkitekturen. Jeg brukte også mye tid på å sette opp en arbeidsflyt for KI-en, med BMAD, egne skills og regler i `CLAUDE.md`. Mellom stegene testet jeg så mye jeg rakk, og jeg leste over planene før de ble bygget.

Det viktigste jeg lærte om å styre KI, er at den trenger riktig kontekst. Når jeg ser tilbake på gangene jeg kranglet med den, var hovedgrunnen nesten alltid at den ikke visste nok om bildet jeg hadde i hodet. Jeg lærte også hvor mye en fast arbeidsflyt som BMAD betyr. Om koden kunne jeg litt fra før, men jeg lærte hvordan Next.js, databasen, testene og infrastrukturen henger sammen, og hvor viktig hvert ledd er.

Det som endret synet mitt mest, var diskusjonene om struktur. Ofte endte KI-en med å forklare meg hva som er god praksis og hvorfor, og det var mer lærerikt enn jeg hadde ventet. Den andre siden er at når jeg ved et uhell lot KI-en ta over helt, mistet jeg kontrollen. Da måtte jeg bruke mye tid på å forstå hva som var gjort, og på å rette det.

Hvor mye KI-en fikk gjøre selv, var et bevisst valg. Faglærer viste 17. november både `/goal`, der KI-en kjører helt til et mål er nådd, og én story om gangen med et menneske i løkka. Jeg lot KI-en kjøre selv innenfor en epic, men styrte selv mellom pilotrundene. Jeg ville lære, og testingen var der jeg kunne kontrollere resultatet. Erfaringen er at ting sjelden går galt på en synlig måte. Det vanligste var at noe virket, men ikke slik jeg hadde ment, som TV-visningen som viste altfor mye. Slike feil fanges bare når jeg tester selv.

Skulle jeg startet på nytt, ville jeg først samlet mye mer informasjon om hva jeg faktisk vil ha, med detaljer og gjerne skisser og diagrammer, slik at KI-en forstår mer av det jeg tenker før den begynner.

**Daniel P Sarjomaa:**

Daniel har ikke bidratt til prosjektet og har ikke skrevet en personlig refleksjon.

---

## 8. Vedlegg (valgfritt)

**Lenker:** repo <https://github.com/IBE160-2026/G101-alfnes-sarjomaa>, pilot <https://toppsvar.vercel.app>. Skjermbilder og diagrammer ligger i `docs-assets/`.

**Annen relevant dokumentasjon:** planlegging, spesifikasjoner og gjennomganger i `.docs/`, prompter i `prompting/` og tester i `tests/`.

**Nøkkeltall per 1. desember:**

| Hva | Tall |
|---|---|
| Commits | Over 500 fra gruppa (alle mine), 6 fra faglærer. Nesten 480 med KI som medforfatter |
| Pull requests | 20 merget |
| Stories | 46 av 49 ferdige, epic 1–10. Story 8.2–8.4 ikke bygget |
| Tester | 873 unit og integrasjon (pluss 1 hoppet over), 128 e2e |
| Suksessmål | SM-1 bestått og SM-3 «pass» 30. november og revisjon 2 med én kjent grense 1. desember, SM-2 F1 0,6849 (mål 0,70), SM-4 ikke kjørt |


**Kilder utenfor repoet:**

- Cui, Z. K., Demirer, M., Jaffe, S., Musolff, L., Peng, S. og Salz, T. (2025). *The Effects of Generative AI on High-Skilled Work: Evidence from Three Field Experiments with Software Developers.* <https://economics.mit.edu/sites/default/files/inline-files/draft_copilot_experiments.pdf>
- METR (2025). *Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity.* <https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/>

---

**Ordantall:** ca. 5 450 ord

**Forventet lengde:** 3000-5000 ord (avhengig av gruppestørrelse og prosjektets kompleksitet)
