# 2026-12-01 kl. 00:15 — Sondre Alfnes

## Oppgave
Bli ferdig med alt før innleveringen samme kveld: frys trinn 1, sjekk Canvas, legg til Docker, skriv ferdig refleksjonsrapporten og lag den endelige zip-fila.

## Plan
- Gå gjennom wikien og Canvas for krav som mangler.
- Frys trinn 1 med en git-tag.
- Legg til Docker på en egen branch med PR, ponytail-review og merge når CI er grønn.
- Fyll ut rapporten gjennom fem spørsmålsrunder der Sondre svarer i stikkord og KI-en formulerer, og kort den ned til rundt 5 000 ord.
- Bygg zip-fila og prøv den i en tom mappe.

## Resultat
- Canvas er lest med en innlogget nettleser. Det har ikke kommet nye krav siden 19. nov., sensorveiledningen er uendret, og rapportmalen er lik fjorårets. Wikien er oppdatert (`5963a37`).
- Trinn 1 er fryst med taggen `trinn-1-frys`. Status er oppdatert i `CLAUDE.md`, README og wikien, og issue #18 er hakt av.
- PR #28 (`811c7e8`) gir `docker compose up --build`, som starter appen med innebygd database og demodata. Faglærer har skrevet «kildekode og docker fil» i Teams. README forklarer Docker og anslår kostnaden for en live gruppering (rundt USD 0,004 for et vanlig spill). Ponytail-review sa «Ship» to ganger, og CI var grønn.
- `refleksjonsrapport.md` er ferdig: jeg-form, 5 030 ord, ingen plassholdere igjen. 5.2 sier at de personlige delene er formulert av KI-en ut fra Sondres svar. Studentnummer og e-post står bare i Canvas-utgaven, fordi repoet er offentlig.
- Leveransen ligger i `~/Desktop/G101-innlevering/`: `G101-alfnes-sarjomaa.zip` og `refleksjonsrapport.md` (Canvas-utgaven).

## Åpne punkter
- Sondre laster opp zip-fila og rapporten i Canvas når innleveringen er åpen, med frist 5. des.
- Etter emnet: slett pilotdatabasen i Neon.

## Tillegg kl. 01:00
- Ponytail-audit av sluttversjonen (`ponytail-audit-2026-12-01.md`) fant ingen kodefeil og ingenting som måtte rettes før innleveringen. To dokumentlinjer er rettet (`4004dc8`).
- Sondre leste rapporten og ba om to rettinger. «Autopilot» om PRD-en stemte ikke helt, og et råsitat fra pilottestingen skulle bort. Begge er gjort (`efb9c54`). Sondre godkjente rapporten.
- Zip-fila og Canvas-utgaven i `~/Desktop/G101-innlevering/` er bygget fra siste commit.
