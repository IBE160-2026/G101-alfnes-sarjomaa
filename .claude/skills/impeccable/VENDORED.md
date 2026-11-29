# Vendret kopi — impeccable

- Kilde: https://github.com/pbakaus/impeccable, commit `89dd7ea` (2026-11-28), mappa `.claude/skills/impeccable/`
- Lisens: Apache 2.0 (`LICENSE`, `NOTICE.md`)
- Vendret inn 2026-11-21 av G101 (fra `b49177d`). Oppdatert 2026-11-29 til `89dd7ea`
  (versjon 4.10.0 → 4.12.0). Endringene er bare tekst i SKILL.md og sju referansefiler, om
  hvordan rapporter lagres og om ventetid i `live`-modus. Utelatelsene under gjelder fortsatt.

**Bevisst utelatt:** `scripts/` (en launcher som laster ned og kjører en ferdigkompilert
binær fra GitHub ved første bruk) og repoets `.claude/settings.json`-hooks, som kjører den
binæren etter hver Edit/Write og ved hver Stop. Vi kjører ikke nedlastede binærer automatisk.
Skillen brukes i sin egen «Launcher unavailable»-modus: les `PRODUCT.md`/`DESIGN.md` direkte.
For oss er det `DESIGN.md` og `EXPERIENCE.md` i `.docs/planning-artifacts/ux-designs/ux-Toppsvar-2026-11-21/`.
Kommandoer i SKILL.md som starter med `scripts/impeccable` er derfor ikke tilgjengelige.
