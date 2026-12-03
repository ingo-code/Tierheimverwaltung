# Inkrement TS-S2b: Bereiche nehmen nur bestimmte Tierarten auf

## Ziel
Ein Bereich legt fest, welche Tierarten er aufnimmt (z. B. Hundeauslauf nur Hunde, Quarantäne Hunde und Katzen).
Eine Katze im Hundeauslauf wird abgelehnt.

## Entscheidungen
- 2026-12-03: Ja, nur bestimmte Tierarten pro Bereich (Nachtrag zu TS-S2)
- Spalte `areas.allowed_species` (JSON-Liste, mind. ein Eintrag), Cast `AsEnumCollection` auf `Species`
- `Species` wandert nach `app/Domain/Shared/` – sonst entstünde ein Kreis Animal ↔ Housing
- Regel in `PlaceAnimal`, Fehler als `PlacementRejected` (422 an `enclosure_id`)
- `PlacementSeeder` wählt Gehege anhand von `allowed_species` statt fest verdrahteter Bereichsnamen

## Akzeptanzkriterien
- [ ] `Species` in `App\Domain\Shared`, alle Verwendungen angepasst, Suite grün
- [ ] Migration `allowed_species` (Standard `["dog","cat"]`), `Area::allows(Species)`
- [ ] `PlaceAnimal` lehnt unerlaubte Tierart ab → 422 „Im Bereich Hundeauslauf sind nur Hunde erlaubt.“
- [ ] `GET /api/areas` liefert `allowed_species`
- [ ] Seeder: Hundeauslauf `dog`, Katzenhaus `cat`, Quarantäne `dog`+`cat`
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
JSON-Spalten, `AsEnumCollection`, `whereJsonContains`, Refactoring mit grüner Testsuite

## Nicht Teil davon
Oberfläche zur Pflege der Bereiche
