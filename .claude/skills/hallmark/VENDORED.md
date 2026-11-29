# Vendret kopi — Hallmark

- Kilde: https://github.com/Nutlope/hallmark, commit `04977e1` (`04977e15f3dfd6ee4b74c887dac3eb52665d6c92`,
  2026-11-11), mappa `skills/hallmark/`
- Lisens: MIT, «Hallmark contributors» (`LICENSE`)
- Vendret inn 2026-11-29 av G101. Omtrent 1,2 MB.

**Tatt med:** `SKILL.md` og `LICENSE` uendret, alle `.md`-filer og `themes/index.json` under
`references/`, og tre skript i `scripts/`:

- `sloplint.mjs`, linteren for slurvete CSS og KI-preg. Ren Node uten avhengigheter: den leser
  `.html`, `.css`, `.tsx`, `.jsx` og lignende og skriver ingenting, unntatt med `--before`, som
  skriver `.hallmark/` i mappa den kjøres fra. Kjøres for hånd, aldri automatisk:
  `node .claude/skills/hallmark/scripts/sloplint.mjs <filer> --scope page`.
- `sloplint-render.mjs`, den valgfrie nettlesersjekken bak `--render` og `--url`. Den trenger
  `puppeteer-core` og en lokalt installert Chrome. Ingen av dem er avhengigheter i prosjektet, og
  skriptet laster ikke ned noe: uten dem skriver det «render tier not run» og fortsetter. Det
  eneste kommandokallet er `npm root -g`, for å finne en global `puppeteer-core`.
- `theme.mjs`, som deler ut temaer og skriver `tokens.css`/`base.css` ved `scaffold`. Uten
  nettverk, unntatt `photos --save`, som henter bilder fra Wikimedia; den kommandoen virker ikke
  her, fordi `photos.json` er utelatt.

**Bevisst utelatt:**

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
- Temafilene og `references/fonts.md` lenker til Google Fonts og Fontshare, og `imagery.md` til
  bilder og logoer på eksterne CDN-er. Hos oss kommer fonter bare fra npm eller `next/font/local`,
  og ingen bilder hentes utenfra (NFR-1, NFR-3).
- `comp.md` og alt som trenger `TOGETHER_API_KEY` brukes ikke: appen skal kunne kjøres uten
  nøkler og betalte kontoer.
