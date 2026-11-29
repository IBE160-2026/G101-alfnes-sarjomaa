# Vendret kopi — Stageshow

- Kilde: https://github.com/benjitaylor/skills, commit `299140f` (`299140fafd08df55a9c234e610c3f64af3f45531`,
  2026-11-04), mappa `stageshow/`
- Lisens: MIT, Benji Taylor (`LICENSE`). Se også `NOTICE.md` om varemerker.
- Vendret inn 2026-11-29 av G101. Omtrent 700 kB.

**Tatt med, uendret:** `SKILL.md`, `README.md`, `LICENSE`, `NOTICE.md`, alle filene i
`references/`, React-kittet i `kit/` (uten `kit/brands/`) og åtte av gulleksemplene i
`examples/`: `hero-demo`, `phone-touch`, `device-pair`, `ai-chat`, `messages`, `static-card`,
`payout-flow` og `choreography`. Frontmatter har ingen `hooks:`, og ingen fil gjør
nettverkskall eller starter prosesser.

**Bevisst utelatt:**

- `scripts/` (filming og sjekker med `playwright-core` og en lokal Chrome, og en dev-server med
  Vite og den valgfrie pakken `portless`), `playground/` (Vite-visningen av eksemplene) og
  `package.json`/`package-lock.json`. Ingenting her skal installeres. Det betyr at
  `node scripts/film.mjs`, `npm run dev` og `--gate`-stegene i `SKILL.md`, `README.md`,
  `references/rehearse.md`, `verify.md`, `review.md` og `annotations.md` ikke er tilgjengelige.
  Vi sjekker demoen i stedet med appens egne Playwright-tester og skjermbilder.
- `kit/brands/` (44 logoer for ekte merkevarer med blandede lisenser og bruksvilkår) og
  `assets/app-icons.ts` (ikoner hentet fra macOS-apper, ikke MIT). `kit/index.ts` og
  `kit/parts/BrandMark.tsx` importerer fortsatt `../brands`, så barrel-fila `kit/index.ts`
  kompilerer ikke uten endring. Importer delene direkte (`kit/stage`, `kit/phone`).
- `teaching/` (bevisst feilaktige eksempler) og de andre eksemplene, blant dem studiene av ekte
  produkter.

**Bruk i appen:** forsiden kopierer bare de kit-filene den bruker til `src/components/stageshow/`,
med lisensteksten øverst i hver fil. `lucide-react` (som `kit/parts/Icon.tsx` trenger) er ikke
lagt til som avhengighet; de kopierte filene bruker det ikke. Kittet er skrevet for React 18,
men virker på React 19.

**Regler som vinner over skillen hos oss:** designkontrakten (`DESIGN.md` og `EXPERIENCE.md`),
PRD §6.3 (ingenting som ligner TV-programmet) og WCAG 2.1 AA. Demoen er dekor (`aria-hidden`)
med ekte tekst ved siden av, og står stille ved `prefers-reduced-motion`.
