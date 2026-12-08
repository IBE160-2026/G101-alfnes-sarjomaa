# Innlevering i WISEflow

## 2026-12-08 kl. 19:33 — Sondre Alfnes

### Oppgave
Sondre hadde lagt WISEflow-flyten (tre skjermbilder), oppgavesettet «IBE160 refleksjonsnotat» og «Unngå juks» i `raw/`. Oppgaven var å lese wikien for kontekst, så `raw/`, slette mappa, oppdatere wikien og gjøre innleveringen klar.

### Plan
- Les wikien og alt i `raw/`.
- Rett innleveringsfakta overalt: WISEflow med frist 15. des. kl. 15:00, ikke Canvas 5. des.
- Gi rapporten overskriften «Bruk av KI-verktøy», som KI-erklæringen i omslaget viser til.
- Slett `raw/`, bygg zip og WISEflow-utgaven på nytt, og sjekk dem i en tom mappe.

### Resultat
- **Innleveringen er en gruppeinnlevering i WISEflow:** åpnet 1. des. kl. 09:00, frist **15. des. kl. 15:00**, karakterskala A–F.
  - Gruppa «Claudeception» har bare Sondre.
  - Omslaget krever en KI-erklæring, og ingen filer er lastet opp ennå.
  - Wikien, `CLAUDE.md` og loggene sa Canvas 5. des., og det var feil.
- Nytt notat `wiki/kurs/innlevering-wiseflow.md` med flyten, reglene, de tre feltene i omslaget og hovedpunktene fra «Unngå juks». Det er lenket fra `index.md`.
- Oppdatert `ibe160.md`, `tidsplan.md`, `refleksjonsrapport.md` (wiki), `plan-fase-3-og-4.md` og Status i `CLAUDE.md`.
- `refleksjonsrapport.md`: §1 sier nå WISEflow. Ny seksjon «Bruk av KI-verktøy» under 8. Vedlegg beskriver KI-bruk i appen, i rapportteksten (intervju, utkast, språkvask, nedkorting) og i prøvesensuren. Ordtall: ca. 4 800 i kapittel 1–7, ca. 5 200 med vedlegget.
- Commit `d3b87b1`, ikke pushet. `raw/` er slettet.
- `~/Desktop/G101-innlevering/` er bygget fra `d3b87b1`:
  - zip med 1 608 filer, uten `.env`, `.data`, `.idea`, `raw` eller studentnummer;
  - `refleksjonsrapport.md` med studentnummer;
  - `refleksjonsrapport.pdf` (14 sider) som reserve.
- Senere samme kveld:
  - Rapporten 5.2 og «Bruk av KI-verktøy» beskriver nå skriveprosessen slik Sondre forklarte den: KI-utkast med intervjuspørsmål, så Sondres egen omskriving med utkastet som inspirasjon, så KI-hjelp med retting og språk (`611617b`).
  - Daniel P Sarjomaa er tatt ut som gruppemedlem i rapporten, README, `CLAUDE.md` og wikien, etter Sondres beslutning (`5565d4b`, beslutningsloggen).
  - Alt er pushet. `~/Desktop/G101-innlevering/WISEflow/` har PDF-en av rapporten, zip-fila og `omslag-KI-kopier-inn.txt` med tekst til omslaget.
- Sjekk av zip-fila i en tom mappe uten nøkkel:
  - `npm ci` ok;
  - 872 tester bestått og 2 hoppet over;
  - `npm run demo` ga 200 på `/`, `/logg-inn` og `/api/health`.

### Åpne punkter
- KI-erklæringen sier at teksten er «min egen, uavhengig av KI-verktøy», mens rapporten er skrevet med KI. Sondre avgjør og spør faglærer i Teams om hvordan skjemaet skal leses i dette emnet.
- Gi faglærer beskjed i Teams om at Daniel ikke er med i innleveringen (tekst ligger i chatten 8. des.).
- Avklar om zip-fila med repoet også skal lastes opp i WISEflow (oppgavesettet heter «refleksjonsnotat»), og sjekk hvilke filtyper og størrelser WISEflow tar imot.
- Fyll ut omslaget og lever i WISEflow innen 15. des. kl. 15:00.

## 2026-12-08 — Sondre Alfnes (levert)

Sondre leverte i WISEflow 8. desember. Han lastet opp PDF-en av rapporten og zip-fila fra `~/Desktop/G101-innlevering/WISEflow/`, som er bygget fra `9bdddc0`, og fylte ut omslaget. Repoet skal ikke endres på GitHub etter dette.

Etter leveringen har Sondre slettet pilotdatabasen på Neon. Pilotadressen https://toppsvar.vercel.app svarte fortsatt 200 på `/` og `/api/health` rett etterpå, men sider som trenger databasen, virker ikke lenger. Ingen åpne punkter gjenstår.
