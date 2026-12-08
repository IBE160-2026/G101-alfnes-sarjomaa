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
- Sjekk av zip-fila i en tom mappe uten nøkkel:
  - `npm ci` ok;
  - 872 tester bestått og 2 hoppet over;
  - `npm run demo` ga 200 på `/`, `/logg-inn` og `/api/health`.

### Åpne punkter
- Sondre godkjenner eller retter teksten under «Bruk av KI-verktøy» i rapporten.
- KI-erklæringen sier at teksten er «min egen, uavhengig av KI-verktøy», mens rapporten er skrevet med KI. Sondre avgjør og spør faglærer i Teams om hvordan skjemaet skal leses i dette emnet.
- Avgjør om Daniel skal inviteres til WISEflow-gruppa. Oppgavesettet sier at alle i gruppa må være knyttet til den.
- Avklar om zip-fila med repoet også skal lastes opp i WISEflow (oppgavesettet heter «refleksjonsnotat»), og sjekk hvilke filtyper og størrelser WISEflow tar imot.
- Fyll ut omslaget og lever i WISEflow innen 15. des. kl. 15:00.
