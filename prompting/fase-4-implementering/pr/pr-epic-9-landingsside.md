# Story 9.1: Forside i lanseringsstil

Gruppa ba 29. november om to ting. Den første var en ekte forside laget med fire designskills: Stageshow (falske produktskjermer og korte markørdemoer), Impeccable (kritikk, revisjon og finpuss), Taste (retning og mikrotekst) og Hallmark (regler mot KI-preg og linteren `sloplint`). Den gamle forsiden fra story 1.2 var én overskrift, én setning og to lenker. Den andre var en feil på piloten: «at https://toppsvar.vercel.app/ er en login side selv om jeg er logget in er rart». `src/app/page.tsx` viste alltid «Logg inn» og «Opprett konto», også med en gyldig økt. Spesifikasjonen er `.docs/implementation-artifacts/spec-9-1-landing-page.md`. Den erstatter UX-DR28 og `/`-raden i EXPERIENCE.md for forsiden, og begge har nå en datert endring.

## Hva er endret
- **Ny forside** i impeccables *Persuade*-modus, med appens egne farger, fonter og komponenter. Alle skjermene bak innlogging, svarskjemaet og TV-visningen er uendret og holder seg i *Operate*-modus.
- **Innlogget vert** ser «Gå til mine spill» i toppen, i hero-delen og i avslutningen, og verken «Logg inn» eller «Opprett konto». Sjekken leser bare om øktcookien finnes, som 404-siden har gjort siden story 1.3, så `/` åpner aldri databasen. En utløpt cookie viser derfor «Gå til mine spill» til neste innlogging, og `/spill` sender videre til innloggingen. Snarveien er merket med `shortcut:`.
- **Demomerknaden** vises bare for den som ikke er logget inn.
- **Fonten:** Bricolage lastes nå også gjennom `next/font/local` med preload, så overskriften ikke brytes om når fonten kommer. Andre tegn enn de latinske faller videre til fontsource-flatene som før.
- **Ingen ny avhengighet** og **ingen migrering**.

## Vendrede skills
Alle er vendret uten hooks, uten skript som laster ned noe og uten hemmeligheter. Hver mappe har en `VENDORED.md` som sier hva som er med, hva som er utelatt og hvorfor.
- **Stageshow:** `benjitaylor/skills`, commit `299140f`, MIT (med `NOTICE.md` om varemerker). Utelatt: `scripts/`, `playground/`, `package.json`, `kit/brands/` (logoer for ekte merkevarer med blandede lisenser), `assets/app-icons.ts` (ikke MIT), `teaching/`, og etter gjennomgangen også `examples/` og `kit/index.ts`.
- **Hallmark:** `Nutlope/hallmark`, commit `04977e1`, MIT. Vi bruker bare `scripts/sloplint.mjs`, som kjøres for hånd. Utelatt: hook-installereren og hooken, bilde-API-et med `TOGETHER_API_KEY`, installereren og vedlikeholdsverktøyene, temabildene og `photos.json`, og etter gjennomgangen også temapipelinen (`themes/`, `theme.mjs`), `sloplint-render.mjs` og `fonts.md`, `imagery.md` og `comp.md`. Mappa gikk fra omtrent 1,1 MB til 490 kB, og `sloplint` gir samme rapport før og etter. `.hallmark/`, som `sloplint --before` skriver, står i `.gitignore`.
- **Impeccable** er oppdatert fra `b49177d` til oppstrøms `89dd7ea` (Apache 2.0). Det er bare tekst i SKILL.md og sju referansefiler. Launcheren og hookene er fortsatt utelatt.
- **Taste** (`leonxlnx/taste-skill`, MIT) er sjekket mot `952435f`. Filene vi vendrer, er uendret oppstrøms.
- **Kopien i appen:** forsiden bruker seksten filer fra Stageshow-kittet, kopiert til `src/components/stageshow/` med MIT-lisensen øverst i hver fil og `LICENSE` ved siden av. ESLint har seks regler slått av bare for den mappa. `cursor.tsx` og `cursors.tsx` er trimmet til de tre markørene demoen viser.

## Siden
- **Hero:** «Festspillet med spørsmål om gjengen», én setning med det ene harde tallet («Opptil 50», grensen fra story 8.7) og én knapp. Ved siden av går en Stageshow-demo av Toppsvars egen flyt: verten skriver et spørsmål, lager én felles lenke og kopierer den, og en telefon svarer. Demoen tones ut og starter forfra fra et tomt utkast. På mobil stopper telefonen under lenkepanelet, så «Kopiert» synes.
- **Seksjonene:** svarskjemaets egen anonymitetslinje som overskrift, med setningen om at verten likevel leser svarene og at de kan sendes til en ekstern KI-tjeneste; et stillbilde av gjennomgangen der Kortstokk og Kortspill slås sammen; topplista på TV-en, der den sammenslåtte gruppa står på plass 2; og avslutningen «Bare verten trenger konto».
- **Sannhet:** ingen oppdiktede tall, kunder, logoer eller sitater, og ingenting som navngir eller ligner TV-programmet (PRD §6.3). «En språkmodell kan slå sammen», fordi svarene ikke slås sammen uten modellnøkkel.
- **Åpent for gruppa:** impeccable mener «Festspill» kan leses som en kunstfestival, og foreslår «Selskapsspill». Overskriften står til gruppa har bestemt seg.

## Tilgjengelighet
- Demoen og stillbildene er `aria-hidden` og har ingen lenke, knapp eller felt. Teksten ved siden av sier det samme.
- `prefers-reduced-motion` gjør hver scene til et stillbilde som forteller hele historien, og pauseknappen vises ikke.
- «Stopp animasjonen» og «Spill av animasjonen» oppfyller WCAG 2.2.2. Knappen vises først når skriptet har kjørt.
- Én `<h1>` og `<h2>`-er i rekkefølge, fokusring på hver tabulatorstopp, 44 px høye mål, og ingen synlig tekst under 14 px. Unntaket er teksten inne i de tegnede skjermene, som skaleres ned som et skjermbilde. Det står i spesifikasjonen.
- Layout shift på `/` (produksjonsbygg) gikk fra 0,162, 0,214, 0,271 og 0,268 på 320, 375, 430 og 560 px til 0 på alle bredder. Scenene får boksen sin reservert i CSS og vises først når de har målt seg.

## Tester
- Ny `tests/e2e/landing.spec.ts` med elleve tester, nummerert AC1 til AC7 i `tests/TRACE.md`. AC8 er prosess: sloplint og impeccable i spesifikasjonen.
- Testene dekker: overskriftene og lenkene for besøkende og for innlogget vert; plakaten ved redusert bevegelse, også på 375 px der «Kopiert» står over telefonen; pauseknappen; at demoen starter andre runde fra et tomt utkast; ingen sidelengs rulling og ingen synlige elementer utenfor høyre kant på fire bredder; og axe, fokusring og 44 px både utlogget og innlogget.
- `visual-foundation.spec.ts` bruker `seriousViolations` på `/`, måler knappene i `main` og sjekker at fonten forhåndslastes.

## Review
Rapportene ligger i `.docs/implementation-artifacts/reviews/story-9-1-*.md`. Spesifikasjonen har seksjonen «Review fixes» med hvert funn, hva som ble gjort og i hvilken commit.
- **`bmad-code-review`:** «Approve» etter én medium og retting av testene, 0 høy, 1 medium og 18 lave. Rettet: breddetesten kunne ikke feile fordi siden klipper seg selv, AC5 var ikke testet slik den sto, axe på plakaten og med `seriousViolations`, tellingen før lenkeløkka, «kan slå sammen», demomerknaden for innlogget vert, pauseknappen ved første visning, tokenene for radius og monospace, at løkka ikke startet forfra, at telefonen dekket «Kopiert» på mobil, at stillbildene fortalte to historier, `.hallmark/` i `.gitignore`, og EXPERIENCE.md og TRACE. Utsatt, slik rapporten anbefaler: utløpt cookie på `/` (16, nå med `shortcut:`), Status i CLAUDE.md (17) og `disable-model-invocation` for Hallmark og Stageshow (19). Åpent: en full e2e-kjøring på standardportene (15), se Sjekker.
- **`ponytail-review`:** ingen «must», tre «should». Rettet: de ubrukte delene av Hallmark og Stageshow er tatt ut, pauseknappen blinker ikke lenger ved redusert bevegelse, og AC5 er testet. Fra «nice»: markøren er trimmet (klientkoden for forsiden gikk fra 20,3 til 14,7 kB gzip), «130 kB» i spesifikasjonen er byttet med målte tall, `shortcut:`-kommentaren, og de doble testene er fjernet.
- **`impeccable` audit:** 14/20 og 18/24, med én «must» og sju «should». Rettet: demoløkka (M1), første visning og fonten (S1), anonymitetslinja som overskrift (S2), tyngre avslutning og litt variert rytme (S3), én historie i stillbildene (S4), telefonen og TV-bildet på mobil (S5) og tokenene (S7). Fra «nice»: pauseknappen som knapp, «Lag felles lenke» sekundær når lenken finnes, metabeskrivelse, Stageshow-linja i bunnteksten borte (MIT krever bare lisensen i kopien, og den er der), og teksten. Avvist: en ekstra fokusregel i `landing.css` bare for å få `sloplint` til å tie om falsk positiv 26a; den ville kopiert regelen i `globals.css`, som e2e-testen allerede sjekker. Åpent: «Festspill» (S6).

## Sjekker
Lint, format og typecheck er rene. `npm run test`: 844 passerer (1 hoppet over). `npm run test:e2e`: 119 passerer. Kjøringen gikk på portene 3200/3201, fordi en annen worktree brukte 3100/3101, og portendringen ble aldri committet; CI på PR-en kjører den committede konfigurasjonen. Den første fulle kjøringen hadde én feil i `progress.spec.ts` (story 8.7, spillsiden, som denne storyen ikke rører), som ventet 5 s på en lenke under parallell last. Den passerte alene og i neste fulle kjøring. `sloplint` på forsidens filer: 1 FAIL (26a, falsk positiv), 1 WAIVED, 2 DISMISSED. Ingen migreringer.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
