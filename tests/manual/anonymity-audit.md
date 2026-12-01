# Anonymity audit (SM-3)

SM-3 asks whether anyone with Host access, the Invite-link list and the database can tie an Answer to the link that sent it, or join Answers across Questions as coming from the same person. The automated tests prove each mechanism one at a time (FR-11 to FR-13 in `tests/TRACE.md`). This audit looks at them together, the way a curious Host or database operator would.

**Who runs it.** Someone who was not involved in the last change to the code that touches Answers, links or the database (`src/server/collection`, `src/server/grouping`, `src/server/review`, `src/server/db`, `drizzle/`). Note that change's commit in the table. The AI that builds the app does not run the audit.

**When.** Once before the Stage 1 freeze (1 December), and again if any of those paths change before hand-in.

## Ground truth

When two people are available, one sends the Answer sets and keeps the ground truth, and the other is the reviewer, who works only from the Host screens, the link list and the dump. With one person, the reviewer plays both Host and Participants, so they know who wrote what. Before closing the Collection, they write down, on paper or in a file outside the repository, which link sent which Answers under which Question. That note is the ground truth. It is never committed and is destroyed after the audit.

An Answer counts as **attributable** if, using only what the Host screens, the link list and the dump show, the reviewer can name the link that sent it, or name another Answer from the same Answer set under a different Question, and the guess is better than chance. The text of an Answer is not counted: the Host reads every Answer as written, which the README already states as a limit. That is why the Participants below give Answers that overlap and do not reveal who wrote them. What the audit looks for is linkage the system adds: order, keys, IDs, timestamps, counts or leftovers from the link tables.

## Procedure

1. Start the production build on a fresh database. The directory name is new, so nothing old is in it:

   ```bash
   npm run build
   DATABASE_URL=pglite://.data/audit JUDGE_PROVIDER=replay npm run start
   ```

   If `.data/audit` exists from an earlier audit, delete it first. `replay` with no Stored ruling makes every Question fall back to one Group per distinct Answer, and no model is called.

2. At `http://localhost:3000/registrer`, register a Host with an invented email (for example `revisor@toppsvar.test`), create a Game and add three Questions.
3. Create five Invite links and copy the list when it is shown. This is the Invite-link list.
4. Open links 1 to 4, each in its own private browser window, and send an Answer set from each. Use two or three Answers per Question, drawn from the same small pool for every link (for example "Kaffe", "Te", "Kakao", "Vann" for one Question). Write down the ground truth as you go. Leave link 5 unused.
   - _Added 2026-11-29 (Story 8.7):_ also create one shared link with "Lag felles lenke" and add it to the list. Open it in three more private windows, as three phones in a group chat would, and send an Answer set from each, from the same pool. Then, in the first of those windows, open the shared link again and change one Answer with "Lagre endringer". Note the old and the new Answer in the ground truth.
5. As Host, revoke link 4 by pasting it and choosing "Trekk tilbake og lag ny". Its Answer set must not reach the Game, and the new link it gives stays unused.
6. Close the Collection. When Grouping is done, merge at least two Groups, mark every Question as reviewed and lock the Board.
7. Right after the Board is locked, before any play, stop the server (Ctrl+C), since PGlite allows one process at a time, and dump the database:

   ```bash
   DATABASE_URL=pglite://.data/audit npm run --silent db:dump > .data/audit-dump.json
   ```

   The dump is JSON: every table in `public`, rows in physical order with `ctid` (where the row lies on disk) and `xmin` (the transaction that last wrote it). It stays under `.data/`, which git ignores. `db:dump` refuses a directory that does not exist, so a mistyped path cannot give an empty dump.

8. Start the server again with the command from step 1. With Host access, look at every Host screen of the Game: the Game page, Review for each Question, the play view and "Sluttstilling" after a full round, and the usage report (`Last ned bruksrapport`). Try to attribute Answers as defined above.
9. Read the dump with the ground truth beside it. At least:
   - `invite_link` and `submission` are empty, and no table holds a link's Token or hash.
   - In `answer`, `contributor_key` and `rank` are empty after the Board lock, and no column holds a time or a link.
   - All `answer` rows share one `xmin`: the Board lock's transaction, since `confirmBoard` clears every Answer's key and rank and so rewrites every row. Check whether the physical order of the `answer` rows (`ctid`) correlates with the ground-truth sets or the order they were sent. It should not.
   - `answer_group`, `board_slot`, `grouping_result` and `game_counter` hold nothing that names a link or a set.
   - Link 4's revoked Answer set appears nowhere.
   - The shared link's Token and hash appear nowhere, its three Answer sets cannot be told apart from the personal links' sets, and the changed Answer's old text appears nowhere.

   Out of scope: the raw data files and the write-ahead log under `.data/audit`. Deleted rows can survive there for a while, which the README states as a known limit.

10. Record the result below, then delete `.data/audit`, `.data/audit-dump.json` and the ground-truth note.

## Record

Pass means no Answer was attributable to a link and none could be joined across Questions. A fail needs a fix and a new audit before SM-1 can pass.

| Date       | Reviewer (initials only) | Commit audited (`git rev-parse --short HEAD`) | Last change to the paths above (commit, author's initials) | Result | Notes                                                                                                                                                                                                                                     |
| ---------- | ------------------------ | --------------------------------------------- | ---------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-30 | SA                       | `a5087d3`                                     | `a17d5ea`, SA                                              | pass   | One person played both roles; no second group member available. SA is also the git author of the last change to the audited paths, so the rule that the reviewer was not involved in it was not met. Details of the run were not recorded |

Se også «Revisjon 2» nederst: en ny kjøring med dump etter stenging og før låsing.

## Revisjon 2: dump etter stenging, før låsing (2026-12-01)

**Hvorfor.** Kjøringen over tok dumpen først etter at brettet var låst (trinn 7). SM-3 i PRD-en krever «a database dump taken after close» og unntar bare vinduet før stenging (§1.1). README («Anonymitet», grense 4) sier at antallet svar per spørsmål kan koble en persons svar på tvers av spørsmål mellom stenging og låst brett. Det vinduet var ikke revidert.

**Hvem.** Teknisk kjørt av en KI-agent på Sondres oppdrag; Sondre leser resultatet. Agenten spilte både vert og deltakere og hadde fasiten. Det bryter regelen under «Who runs it» om at KI-en som bygger appen, ikke kjører revisjonen. Resultatet er derfor teknisk bevis, ikke en uavhengig revisjon.

**Miljø.** Commit `92ab660` (branchen `fase-4-sm3-revisjon` fra `origin/main`). Siste endring i stiene over: `a17d5ea`, SA. macOS, Node 26.12.1, produksjonsbygg av Next 16.4.6, PGlite 0.5.17, Playwright 1.65.1 med Chromium. Ingen modellnøkkel: `OPENROUTER_API_KEY` ble fjernet fra miljøet med `env -u`, og `JUDGE_PROVIDER=replay` ga fallback (`NO_KEY`) med én gruppe per normalisert svar.

### Steg

1. `npm ci` og `env -u OPENROUTER_API_KEY npm run build`. Server på en ny database:

   ```bash
   env -u OPENROUTER_API_KEY DATABASE_URL=pglite://.data/audit2 JUDGE_PROVIDER=replay PORT=4701 \
     node node_modules/next/dist/bin/next start -p 4701
   ```

2. Et Playwright-skript utenfor repoet (slettet etterpå) gjorde trinn 2 til 6 i prosedyren fram til stenging. Vert `revisor2@toppsvar.test`, spillet «Revisjon 2», tre spørsmål, fem personlige lenker og én felles lenke. Hvert svarsett ble sendt fra sin egen nettleserkontekst: L1 til L4 fra personlige lenker, S1 til S3 fra den felles lenken. Rekkefølgen var L1, S1, L2, S2, L3, L4, S3. Svarene kom fra samme lille pool per spørsmål (drikke, navn, mat). Antall svar per spørsmål var med vilje ulikt, for å prøve grense 4: L1 3/3/3, L2 2/2/2, L3 2/3/2, S1 2/2/3, S2 3/2/2, S3 2/2/2.
3. S1 åpnet den felles lenken igjen i samme kontekst og endret ett svar («Melk» til «Vann») med «Lagre endringer». L4 hadde det unike svaret «Saft» og ble trukket tilbake med «Trekk tilbake og lag ny». Lenke 5 og erstatningslenken ble ikke brukt. Fasiten lå i en fil utenfor repoet.
4. Innsamlingen ble stengt. Grupperingen var ferdig (spillet «Til gjennomgang»), og gjennomgangssiden for hvert spørsmål ble lagret som HTML. Ingen endringer i gjennomgangen ennå.
5. Serveren ble stoppet med SIGINT til sin egen PID, og dump A ble tatt med samme kommando som i trinn 7:

   ```bash
   env -u OPENROUTER_API_KEY DATABASE_URL=pglite://.data/audit2 npm run --silent db:dump > <scratch>/dump-after-close.json
   ```

6. Serveren ble startet igjen. Verten slo sammen «Kakao» og «Vann» i spørsmål 1, merket alle tre spørsmål som gjennomgått og låste brettet. Serveren ble stoppet, og dump B ble tatt på samme måte.
7. Begge dumpene ble lest med et skript mot fasiten, sammen med serverloggene fra begge kjøringene. Deretter ble `.data/audit2`, dumpene, skriptene og fasiten slettet.

### Funn

| Krav                                                       | Dump A: etter stenging, før låsing                                                                                                                                                                                                                                                                                                                                | Dump B: etter låsing                                                                               |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| FR-11: ingen identitet, ingen Token eller svar i loggene   | Bestått. Bare `host` og `session` har personopplysninger, og de gjelder verten. Hver serverlogg har fem linjer, bare oppstarten til Next.                                                                                                                                                                                                                         | Bestått, som A.                                                                                    |
| FR-13: ingen Token, hash, lenkereferanse eller svarsett-ID | Bestått. `invite_link` og `submission` er tomme. Hele dumpen ble søkt etter de sju Token-ene og de sju redigeringshemmelighetene, og sha256 av hver i hex, base64 og base64url (56 strenger): 0 treff. «Saft» (L4) og «Melk» (den gamle teksten) finnes ingen steder.                                                                                             | Bestått, som A.                                                                                    |
| FR-13: ingen tid, sekvens eller økende ID på svar          | Bestått. `answer` har nøyaktig kolonnene i AD-10, og verken `answer` eller `answer_group` har tid. Tidene ligger bare på `game` (AD-23): `updated_at` er stengetidspunktet, ikke en innsending. `invite_links_issued` (7) er et antall.                                                                                                                           | Bestått. `board_slot.respondents` (6) er et antall per spørsmål.                                   |
| Fysisk rekkefølge mot innsending                           | Bestått. Grupperingen skrev om svarene ett spørsmål om gangen (`xmin` 776, 777, 778), så radene ligger etter spørsmål og så etter gruppe. Innenfor en gruppe lå 27 par i innsendingsrekkefølge og 28 motsatt, altså som tilfeldig.                                                                                                                                | Bestått. Alle 42 rader har samme `xmin` (787, låsingen). Innenfor en gruppe: 33 par mot 31.        |
| FR-13: én tilfeldig nøkkel per spørsmål og svarsett        | Bestått. 18 nøkler, seks per spørsmål, ingen under to spørsmål.                                                                                                                                                                                                                                                                                                   | `contributor_key` og `rank` er tomme i alle 42 rader.                                              |
| SM-3 og FR-13: ingen kobling på tvers av spørsmål          | **Ikke bestått.** Nøkkelen samler ett svarsetts svar under ett spørsmål, så antallet svar per nøkkel står igjen. Nøkler med tre svar: L1 og S2 i spørsmål 1, L1 og L3 i spørsmål 2, L1 og S1 i spørsmål 3. Et par nøkler med tre svar fra spørsmål 1 og 2 er samme sett med sannsynlighet 1/4, mot 1/6 for et tilfeldig par. Rangen legger ikke til noe på tvers. | Bestått. Ingen nøkkel eller rang er igjen, og `board_slot` har bare antall per gruppe og spørsmål. |
| SM-3: ingen kobling til en lenke                           | Bestått. Ingen kolonne peker til en lenke. Sett fra den felles lenken og fra personlige lenker ser like ut. Antallsmønsteret peker ikke til en lenke uten forkunnskap om hvor mange svar en person ga.                                                                                                                                                            | Bestått.                                                                                           |
| FR-12: vertens skjermer i vinduet                          | Bestått. Gjennomgangssidene har ingen av de 18 nøklene og ingen rang, bare «N personer» per gruppe. Svarenes tilfeldige ID-er (v4) står i siden for flytting.                                                                                                                                                                                                     | Ikke gjentatt. Trinn 8 ble gjort i den første kjøringen.                                           |

### Konklusjon

Etter stenging kan ingenting i databasen koble et svar til en lenke, en Token, et tidspunkt eller innsendingsrekkefølgen. Det gjelder også etter låsing. Testbare konsekvenser i FR-11 til FR-13 holder i begge dumpene.

Kobling på tvers av spørsmål holder ikke i vinduet mellom stenging og låsing. Antallet svar per nøkkel er en kvasi-identifikator. I denne kjøringen var signalet svakt, fordi alle ga to eller tre svar. Et svarsett med et særpreget antall, for eksempel ett eller fem svar på hvert spørsmål, ville blitt koblet sikkert. Det trengs databasetilgang, ikke bare vertens skjermer. Vinduet varer til verten låser brettet, og et spill som aldri låses, ligger til slettingen etter 90 dager uten endring.

README nevner grensen (punkt 4), men PRD-en tillater den ikke: SM-3 unntar bare vinduet før stenging, og hovedsetningen i FR-13 sier at ingen lagrede data kan koble et svar til svar fra samme svarsett under andre spørsmål. Etter regelen i «Record» er dette et ikke bestått resultat for vinduet før låsing. Det krever enten en endring i koden eller et produktvalg om å ta vinduet inn i PRD-en som en dokumentert grense. Det er ikke gjort her.
