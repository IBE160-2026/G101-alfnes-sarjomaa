# Vendret kopi — Stageshow

- Kilde: https://github.com/benjitaylor/skills, commit `299140f` (`299140fafd08df55a9c234e610c3f64af3f45531`,
  2026-11-04), mappa `stageshow/`
- Lisens: MIT, Benji Taylor (`LICENSE`). Se også `NOTICE.md` om varemerker.
- Vendret inn 2026-11-29 av G101. Omtrent 600 kB uten `examples/` og `kit/index.ts`.

**Tatt med, uendret:** `SKILL.md`, `README.md`, `LICENSE`, `NOTICE.md`, alle filene i
`references/` og React-kittet i `kit/` (uten `kit/brands/` og `kit/index.ts`). Frontmatter har
ingen `hooks:`, og ingen fil gjør nettverkskall eller starter prosesser.

**Bevisst utelatt:**

- `scripts/` (filming og sjekker med `playwright-core` og en lokal Chrome, og en dev-server med
  Vite og den valgfrie pakken `portless`), `playground/` (Vite-visningen av eksemplene) og
  `package.json`/`package-lock.json`. Ingenting her skal installeres. Det betyr at
  `node scripts/film.mjs`, `npm run dev` og `--gate`-stegene i `SKILL.md`, `README.md`,
  `references/rehearse.md`, `verify.md`, `review.md` og `annotations.md` ikke er tilgjengelige.
  Vi sjekker demoen i stedet med appens egne Playwright-tester og skjermbilder.
- `kit/brands/` (44 logoer for ekte merkevarer med blandede lisenser og bruksvilkår) og
  `assets/app-icons.ts` (ikoner hentet fra macOS-apper, ikke MIT). `kit/parts/BrandMark.tsx`
  importerer fortsatt `../brands` og kompilerer ikke; den brukes ikke. Importer delene direkte
  (`kit/stage`, `kit/phone`).
- `kit/index.ts`, barrel-fila, tatt ut 2026-11-29 etter ponytail-gjennomgangen av story 9.1: den
  importerte `./brands` og kunne ikke kompilere.
- `examples/` (gulleksemplene), tatt ut samme dag: viseren `playground/` er utelatt, så de kunne
  bare leses som kildekode, og forsiden finnes allerede. `SKILL.md` og `references/` peker
  fortsatt på dem.
- `teaching/` (bevisst feilaktige eksempler).

**Bruk i appen:** forsiden kopierer bare de kit-filene den bruker til `src/components/stageshow/`,
med lisensteksten øverst i hver fil. Kopien av `cursor.tsx` og `cursors.tsx` er trimmet til de
tre markørene demoen viser (pil, I-strek og hånd); resten finnes i `kit/` her. Fra 2026-11-30 er
også det forsiden ikke bruker tatt ut av kopien (funn 7 i ponytail-revisjonen): `clock.ts` med
filmklokka, `LockScreen`, `Notification` og `WALLPAPER` i `phone.tsx` med CSS-en sin, `startSlope`,
film-kroken `window.__stageshow` i `stage.tsx` og klassene `ss-fade-*`, `ss-recede`, `ss-glass`,
`ss-window`, `ss-popover` og `ss-keep-mono`, og keyframes `ss-spin` og `ss-fade-in`. Rundt 450 linjer til er ikke i bruk (`Act`-metodene `scroll`, `key`, `drag`, `enter`, `mark` og `cursor`, `keys.tsx` og `keys.css`, `thumb` i `measure.ts`), men de ble stående fordi trinn 1 var fryst da det ble funnet (ponytail-audit 2026-12-01). `lucide-react` (som `kit/parts/Icon.tsx` trenger) er ikke
lagt til som avhengighet; de kopierte filene bruker det ikke. Kittet er skrevet for React 18,
men virker på React 19.

**Regler som vinner over skillen hos oss:** designkontrakten (`DESIGN.md` og `EXPERIENCE.md`),
PRD §6.3 (ingenting som ligner TV-programmet) og WCAG 2.1 AA. Demoen er dekor (`aria-hidden`)
med ekte tekst ved siden av, og står stille ved `prefers-reduced-motion`.
