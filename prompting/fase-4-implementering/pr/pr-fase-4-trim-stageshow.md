# Fjern ubrukt kode fra Stageshow-kitet

Funn 7 i `ponytail-audit-2026-11-30.md`: kopien av Stageshow-kitet i `src/components/stageshow/` hadde rundt 700 linjer som forsiden aldri bruker. CLAUDE.md sier at vi bare skal kopiere de kit-filene som faktisk brukes. Denne PR-en tar ut resten, uten å endre hva forsiden gjør.

## Endringer

- **`clock.ts`** er slettet (305 linjer). Filmklokka `installVirtualClock` ble aldri installert, så `clock.layoutRaf` var alltid `requestAnimationFrame`. `stage.tsx` kaller nå `requestAnimationFrame` og `cancelAnimationFrame` direkte.
- **`phone.tsx`** og **`phone.css`**: `LockScreen`, `Notification` og `WALLPAPER` er fjernet, med `.ss-lock*`- og `.ss-notification*`-reglene (325 linjer). Statuslinjeikonene som `Phone` bruker, står igjen.
- **`stage.tsx`**: film-kroken `window.__stageshow` (`slow` og `theme`) er fjernet. Den ble bare satt av `film.mjs`, som ikke er vendret inn.
- **`ease.ts`**: `startSlope` er fjernet.
- **`stage.css`**: klassene `ss-fade-b/r/br`, `ss-recede`, `ss-glass`, `ss-window`, `ss-popover` og `ss-keep-mono` og keyframes `ss-spin` og `ss-fade-in` er fjernet.
- **`VENDORED.md`** for stageshow sier hva som er tatt ut av kopien.

Hver eksport og CSS-klasse ble sjekket med grep i `src/` og `tests/`, også etter klassenavn satt sammen som strenger. Lisensoverskriften står fortsatt øverst i hver fil.

## Ingen migreringer

Ingen skjemaendring og ingen ny miljøvariabel.

## Sjekker

Format, lint og typecheck er rene. `npm run test`: 871 passerer (1 hoppet over). `landing.spec.ts` og `visual-foundation.spec.ts`: 28 passerer. Hallmarks `sloplint` på forsidens filer gir samme resultat som før, siden de ikke er endret.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
