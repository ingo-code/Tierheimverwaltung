# Inkrement TS-S3: Gesundheitszustände + HealthSummary

## Ziel
Für ein Tier werden Leiden erfasst und wieder als „ausgeheilt“ markiert. Das Backend fasst sie zu **einer**
Ampel-Aussage für die Karte zusammen.

## Entscheidungen
- F5: `severity` = `healthy` | `observation` | `acute`. Die Karte zeigt nur 2 Farben: `observation` und `acute` → Rot
- F6: Kartentext = schwerstes offenes Leiden, bei Gleichstand das neueste, plus `more_count`
- F19: öffentliche Fassung nur „Gesund“ / „Besondere Pflege nötig“
- Die Regel liegt als framework-freie Klasse `HealthSummary` im Domain-Ordner

## Akzeptanzkriterien
- [x] Enum `Severity`, Migration `health_conditions` (`animal_id`, `label`, `severity`, `diagnosed_at`, `resolved_at` NULL, `note` NULL)
      + Index `(animal_id) WHERE resolved_at IS NULL`
- [x] `Animal::activeConditions()`
- [x] `HealthSummary::fromConditions()` → `{status: healthy|ailment, label, more_count}`. **Unit-Tests** für: keine Leiden,
      ein Leiden, mehrere (Schwere, Gleichstand, Datum), nur ausgeheilte
- [x] `HealthSummary::forPublic()` → „Gesund“ / „Besondere Pflege nötig“ (Unit-Test)
- [x] `POST /api/animals/{animal}/health-conditions` → `201`; `PATCH …/{condition}/resolve` → setzt `resolved_at`
- [x] FormRequest: `label` Pflicht max. 100, `severity` nur Enum-Werte, `diagnosed_at` nicht in der Zukunft
- [x] Seeder: einige Demo-Tiere mit Leiden (z. B. „Chronischer Katzenschnupfen“)
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
Backed Enums + Casts, Domain-Klasse ohne Framework (reine Unit-Tests), Query-Constraints auf Relationen

## Nicht Teil davon
Medikationen (Inkr. 8, F7: später optional `health_condition_id`), Oberfläche, Gelb in der Ampel
