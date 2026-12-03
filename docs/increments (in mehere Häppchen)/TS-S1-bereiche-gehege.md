# Inkrement TS-S1: Bereiche + Gehege (Stammdaten)

## Ziel
Das Tierheim hat Bereiche (z. B. „Hundeauslauf“, „Katzenhaus“) mit Gehegen (z. B. „A3“, Kapazität 4).
Das ist die Grundlage für die Belegung (S2) und die Gehege-Zeile auf der Karte.

## Entscheidungen
- F4: Bereich ist eine eigene Tabelle `areas`
- Gehege-Code eindeutig, Kapazität ≥ 1
- Noch keine Oberfläche, Pflege vorerst über Seeder (siehe Übersicht „fehlende Designs“)

## Akzeptanzkriterien
- [x] Migration `areas` (`id`, `name` unique) und `enclosures` (`id`, `area_id` FK, `code` unique, `capacity` int ≥ 1)
- [x] Models `Area` (`hasMany enclosures`) und `Enclosure` (`belongsTo area`) in `app/Domain/Housing/`
- [x] Value Object `EnclosureLabel` → „A3 · Hundeauslauf“ (Unit-Test)
- [x] `GET /api/areas` → Bereiche mit ihren Gehegen (API Resource, Eager Loading)
- [x] Factories + Seeder: 3 Bereiche (Hundeauslauf, Katzenhaus, Quarantäne), je 3–4 Gehege
- [x] `php artisan test` und `pint --test` grün

## Lernziel (Laravel)
`belongsTo`/`hasMany`, Fremdschlüssel mit `constrained()`, Seeder, verschachtelte Resources

## Nicht Teil davon
Tiere zuweisen (→ S2), Anlegen/Bearbeiten per API, Oberfläche
