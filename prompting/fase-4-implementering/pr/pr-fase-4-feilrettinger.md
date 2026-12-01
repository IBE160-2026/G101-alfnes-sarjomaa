# Feilrettinger etter vurderingsgjennomgangen

Et vurderingspanel gikk gjennom appen etter at trinn 1 ble fryst (taggen `trinn-1-frys`), og fant tre små feil. En ny anonymitetsrevisjon samme dag fant i tillegg ett hull. Etter frysen er bare feilrettinger, tester og dokumentasjon lov, og denne PR-en er bare det: tre feilrettinger, hver med en test som feiler uten rettingen, og PRD-en rettet der den ikke lenger stemte med koden. Ingen nye funksjoner.

**SM-3 som kjent grense.** Revisjon 2 av anonymiteten (`tests/manual/anonymity-audit.md`) tok dumpen rett etter stenging og fant at antallet svar per spørsmål kan koble ett svarsett svakt på tvers av spørsmål fram til låsing. Det krever databasetilgang og vises ikke på vertens skjermer. Å fjerne det ville endret datamodellen for grupperingen etter frysen, så vinduet er skrevet inn i SM-3 som en kjent grense, slik README allerede hadde det (grense 4). KI-en valgte dette etter Sondres beskjed 1. desember om å gjennomføre alle anbefalte tiltak, og Sondre godkjente valget uttrykkelig etter mergen samme dag; beslutningen står i `wiki/prosjekt/beslutninger.md`.

## Endringer

- **FR-20, flytting av en hel gruppe ga målet nytt navn.** Når verten flyttet en hel gruppe inn i en annen, ble målets standardnavn regnet ut på nytt fra de nye svarene. Hadde kildegruppa flere personer bak sitt vanligste svar enn målet, tok målet kildens navn, og meldingen leste for eksempel «Per» er flyttet til «Per». FR-20 sier at målet beholder navnet sitt. Årsaken var at en flytting aldri fryste målets navn (spec 5.3), mens story 8.10 regnet med at navnet ble stående. Nå sender `review.moveAnswers` målets nåværende navn til `grouping.moveAnswers`, som lagrer det som `custom_label` når flyttingen tømmer en kildegruppe, slik en sammenslåing gjør. En delvis flytting fryser fortsatt ikke navnet. Meldingen bruker navnet fra resultatet, så den er riktig på både norsk og engelsk uten endring i tekstene.
- **FR-27, TV-siden sluttet å følge etter 10 minutter uten trekk.** TV-siden spør etter lagret tilstand hvert 2. sekund, men stoppet helt når ingenting hadde endret seg på 10 minutter, for at et glemt TV-vindu ikke skulle holde serveren og databasen opptatt (AD-17, story 8.5). En TV på en annen enhet sto da stille til noen ga den fokus. Nå går spørringen ned til hvert 10. sekund i stedet for å stoppe (`TV_IDLE_POLL_MS` i `src/lib/limits.ts`), og tilbake til hvert 2. sekund ved en endring, fokus eller når siden vises igjen. Det gjelder også TV-siden som venter på at spillet starter.
- **Next sitt utviklingsmerke i demoen.** `npm run demo` kjører `next dev`, og merket «N» nederst til venstre la seg over innholdet på hver skjerm ved 375 px. `devIndicators: false` i `next.config.ts` skjuler det, slik dokumentasjonen til Next 16.4 beskriver. Feil vises fortsatt, og demoen kjører fortsatt `next dev`.
- **PRD (`prd.md`, «Amended 2026-12-01»).** FR-24 beskrev fortsatt én felles skjerm, selv om story 8.6 delte spillet i en TV-visning og en vertsvisning. Kravet beskriver nå de to visningene, og oppførselen er den samme. FR-27 sier nå at en TV-side etter 10 minutter uten endring følger innen omtrent 10 sekunder, og innen omtrent 2 sekunder igjen etter neste endring. Endringene står i §0 og §11, og `PRD.md` er generert på nytt med `scripts/sync-brief.sh`. FR-20 sa allerede at målet beholder navnet, så den teksten er uendret. AD-17 i arkitekturen har fått en tilsvarende merknad.

## Tester

- `tests/integration/review.test.ts`: en ny test flytter hele gruppa «Anne, Per» inn i «Dina» og sjekker at navnet «Dina» står i resultatet, i `custom_label` og på brettet. Testen for story 8.10 som sa at navnet ikke ble fryst ved flytting av en hel gruppe, sier nå at det blir fryst. Begge feiler uten rettingen.
- `tests/e2e/tv.spec.ts`: testen med falsk klokke har TV-siden i en egen nettleserkontekst, så bare spørringen kan flytte den. Etter 10 minutter uten endring gir fem tikk på 2 sekunder én oppdatering (ikke null), en avsløring fra vertsvisningen når TV-en, og etter endringen og etter fokus oppdaterer den hvert 2. sekund igjen. Uten rettingen feiler den med 0 oppdateringer.
- `tests/unit/next-config.test.ts`: `devIndicators` er `false`. Feiler uten rettingen.
- `tests/TRACE.md` er oppdatert under FR-20, FR-24 (der TV-testene står) og NFR-6.

## Ingen migreringer

Ingen skjemaendring og ingen ny miljøvariabel.

## Sjekker

Format, lint og typecheck er rene. `npm run test`: 873 passerer (1 hoppet over). `npm run test:e2e`: 128 passerer.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
