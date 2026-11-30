# Kjør demoen i Docker

Faglæreren skrev en gang i Teams at innleveringen er «Kildekode og docker fil». Appen trenger ikke Docker: `npm install` og `npm run demo` starter den med innebygd PGlite under `.data/`, uten modellnøkkel, og dommeren bruker lagrede avgjørelser. Denne PR-en legger til den minste Docker-veien som gir sensor den samme demoen, for den som har Docker, men ikke Node. Trinn 1 er fryst, så dette er bare pakking og dokumentasjon. Appen er uendret.

## Endringer

- **`Dockerfile`**: ett trinn på `node:22-slim` (`.nvmrc` sier 22.13). Den kjører `npm ci` som brukeren `node`, kopierer kildekoden og starter `npm run demo`, slik README gjør. Demoen kjører `next dev`, så vi har ikke laget en produksjonsvei som README ikke har. Ingen `.env` kopieres, og ingen hemmeligheter er bakt inn.
- **`.dockerignore`**: `node_modules`, `.next`, `.data`, `.env*` (men `.env.example` er med), `.git`, `.claude/worktrees`, `.idea`, testresultater, `*.zip` og logger.
- **`README.md`**: en kort seksjon «Med Docker» etter hurtigstarten, med de to kommandoene. `npm run demo` er fortsatt hovedveien. Seksjonen sier at dataene forsvinner med containeren, og at porten må være den samme på begge sider (`-e PORT=4000 -p 4000:4000`), fordi lenkene i appen følger `PORT`. Den sier også at demoen alltid bruker lagrede avgjørelser. Vil man ha live gruppering, starter man `npm run dev` i containeren med `-e OPENROUTER_API_KEY=<nøkkel>`.

Ingen `docker-compose.yml`: den ville ikke gitt noe de to kommandoene ikke gir. `scripts/make-zip.sh` bruker `git archive`, så de nye filene kommer med i zip-fila når de er committet.

## Ingen migreringer

Ingen skjemaendring og ingen ny miljøvariabel.

## Sjekker

Kjørt i OrbStack (Docker 29.8.2) på en Mac med Apple Silicon:

- `docker build` tok 49 s. Bildet er 1,51 GB på disk (410 MB komprimert), mest `node_modules` med utviklingsavhengighetene som `next dev` og `tsx` trenger.
- `docker run -p 3000:3000`: første svar etter 5 s. `/`, `/logg-inn` og `/api/health` gir 200. Demoinnloggingen (`demo@toppsvar.test`) ble prøvd i en nettleser med Playwright og gikk videre til `/spill`, der demospillet «Hyttetur med gjengen» står. Loggen har ingen feil, bare de ventede «.env.local not found».
- `-e PORT=4518 -p 4518:4518`: demoen skriver ut `http://localhost:4518/logg-inn`, og siden gir 200.
- `npm run dev` som kommando i containeren: `/`, `/logg-inn` og `/api/health` gir 200.
- `docker stop` tok 1 s, så `--init` trengs ikke.

Format, lint og typecheck er rene. `npm run test`: 871 passerer (1 hoppet over).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
