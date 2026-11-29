# Vendret kopi — Hallmark

- Kilde: https://github.com/Nutlope/hallmark, commit `04977e1` (`04977e15f3dfd6ee4b74c887dac3eb52665d6c92`,
  2026-11-11), mappa `skills/hallmark/`
- Lisens: MIT, «Hallmark contributors» (`LICENSE`)
- Vendret inn 2026-11-29 av G101. Omtrent 490 kB etter at de ubrukte delene ble tatt ut samme dag.

**Tatt med:** `SKILL.md` og `LICENSE` uendret, `.md`-filene under `references/` unntatt de tre
som er nevnt nedenfor, og ett skript:

- `scripts/sloplint.mjs`, linteren for slurvete CSS og KI-preg. Ren Node uten avhengigheter: den
  leser `.html`, `.css`, `.tsx`, `.jsx` og lignende og skriver ingenting, unntatt med `--before`,
  som skriver `.hallmark/` i mappa den kjøres fra (mappa står i `.gitignore`). Kjøres for hånd,
  aldri automatisk: `node .claude/skills/hallmark/scripts/sloplint.mjs <filer> --scope page`.

**Bevisst utelatt:**

- Temapipelinen, tatt ut 2026-11-29 etter ponytail-gjennomgangen av story 9.1:
  `references/themes/` (52 temafiler og `index.json`), `scripts/theme.mjs` (deler ut temaer og
  skriver `tokens.css`, `base.css`, `.hallmark/log.json` og `.hallmark/salt`) og
  `references/fonts.md`, `imagery.md` og `comp.md` (Google Fonts, eksterne bilder og et betalt
  bilde-API). Designkontrakten låser farger og fonter, så temaene skal aldri deles ut her.
  `SKILL.md` og flere referanser peker fortsatt på disse filene.
- `scripts/sloplint-render.mjs`, nettlesersjekken bak `--render` og `--url`. Den trengte
  `puppeteer-core` og Chrome, som ikke er avhengigheter i prosjektet. Uten fila skriver
  `sloplint` «render tier not run» og fortsetter; den statiske rapporten er den samme (sjekket
  på forsidens filer før og etter).

- `scripts/install-hook.mjs` og `scripts/lint-hook.mjs`: en installer som skriver en
  PostToolUse-hook i `.claude/settings.json`, og hooken selv. Vi kjører ingen hooks.
  `references/flow.md` (linje 97 og 110) og `SKILL.md` (siste avsnitt) nevner fortsatt
  «edit-time hook»; teksten er uendret, men fila den peker på finnes ikke her.
- `scripts/install.mjs` (kopierer skillen inn i hjemmemappa og sletter mapper der),
  `scripts/imagegen.mjs` (kaller Together AI sitt bilde-API med `TOGETHER_API_KEY`),
  `scripts/capture.mjs` (skjermbilder med puppeteer), `scripts/picture.mjs` og
  `scripts/refcheck.mjs` (vedlikeholdsverktøy for forfatterne), testene og `scripts/fixtures/`.
- `scripts/photos.json` (450 kB med lenker til bilder på Wikimedia) og de 50 temabildene
  `references/themes/*.jpg` (5,3 MB). Repoet leveres som zip, og appen bruker ingen eksterne
  bilder. `themes/index.json` peker derfor på bilder som ikke finnes.
- `agents/openai.yaml` og repoets `.claude-plugin/`: metadata for andre verktøy.

**Regler som vinner over skillen hos oss:**

- Designkontrakten (`DESIGN.md` og `EXPERIENCE.md` i
  `.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/`) er det låste systemet. Skillen
  ser bare etter `DESIGN.md` i rota, så pek den dit.
- Fonter kommer bare fra npm eller `next/font/local`, og ingen bilder hentes utenfra (NFR-1,
  NFR-3). Alt som trenger `TOGETHER_API_KEY` brukes ikke: appen skal kunne kjøres uten nøkler og
  betalte kontoer.
