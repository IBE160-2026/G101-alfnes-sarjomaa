# Epic 10: norsk er alltid standardspråket

Sondre bestemte 30. november at norsk alltid er standard. Engelsk vises bare når den besøkende selv har valgt det med språkknappen (informasjonskapselen `locale=en`). Nettleserens språk (`Accept-Language`) brukes ikke lenger. Dette lukker den åpne beslutningen fra PR-en for `epic-10-to-sprak`.

## Endringer

- **`parseLocale`** i `src/lib/i18n/index.ts` tar bare informasjonskapselen: `nb` eller `en` gir det språket, alt annet gir norsk.
- **`getLocale`** i `src/server/locale.ts` leser ikke lenger `headers()`, og `global-error.tsx` sender ikke lenger `navigator.language`. `headers()`-mocken i `tests/integration/next-mocks.ts` er fjernet, fordi ingenting bruker den.
- **`playwright.config.ts`** setter ikke lenger `locale: "nb-NO"`. Den ble lagt til fordi Chromium sender `en-US`. At hele e2e-pakken går uten den, viser den nye standarden.
- **Dokumentasjon:** PRD NFR-7 (endret 2026-11-30, med `PRD.md` synket), AC3 og endringslogg i `spec-10-1-english-and-norwegian.md`, AC3 i `epics.md`, språkregelen i `EXPERIENCE.md`, språkkonvensjonen i arkitekturen, språkavsnittet i README og `tests/TRACE.md`.

## Tester

- Enhet: `parseLocale("en")` gir engelsk, og uten informasjonskapsel eller med en ugyldig verdi gir den norsk.
- E2e: en nettleser med `Accept-Language: en` og uten informasjonskapsel får norsk forside, og «English» bytter fortsatt til engelsk.

## Ingen migreringer

Ingen skjemaendring og ingen ny miljøvariabel.

## Sjekker

Lint, format og typecheck er rene. `npm run test`: 871 passerer (1 hoppet over). `npm run test:e2e`: 128 passerer, uten `locale: "nb-NO"` i Playwright.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
