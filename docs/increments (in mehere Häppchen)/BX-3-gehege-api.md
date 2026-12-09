# Inkrement BX-3: Gehege-Übersicht + Löschen (API)

## Ziel
Das Frontend bekommt mit einem Aufruf alles für die Box-Seite: eine Seite Gehege inklusive Tier und Füllständen sowie die Zähler über alle Gehege.

## Entscheidungen
- B8: Seitengröße `per_page` ∈ {2, 4, 6, 8}, Standard 6; die Zähler beziehen sich auf alle Gehege
- Sortierung: Bereich, dann Code (stabil beim Blättern)
- B7: Löschen nur, wenn das Gehege frei ist (Action `DeleteEnclosure` mit Zeilensperre, Fehler `EnclosureNotDeletable` → 422 unter `enclosure`)
- Neue Relationen: `Enclosure::currentPlacement()`, `Placement::animal()`; Karte zusätzlich mit `name` („Gehege A3“) für das Frontend

## Akzeptanzkriterien
- [x] `GET /api/enclosures?per_page=6&page=1` → `data[]`: `id`, `code`, `area`, `size_m2`, `occupied`,
      `animal` (`id`, `name`, `species_label`, `photo_url`) oder `null`, `water`/`food` (`percent`, `is_low`)
- [x] `meta`: Pagination + `summary` `{occupied, free}` über alle Gehege
- [x] `per_page` außerhalb von 2/4/6/8 → 422
- [x] Eager Loading: keine N+1-Abfragen (Test mit Query-Zähler)
- [x] `DELETE /api/enclosures/{enclosure}` → frei: `204` (Soft Delete) · belegt: `422` „Gehege ist belegt – Tier zuerst umsetzen“
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
`paginate()` + Resource Collections mit eigenen `meta`-Daten, Eager Loading mit Constraints, Query Builder für Zähler

## Nicht Teil davon
Anlegen (→ BX-5), Filter/Suche
