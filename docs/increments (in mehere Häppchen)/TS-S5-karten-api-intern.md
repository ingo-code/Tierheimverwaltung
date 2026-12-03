# Inkrement TS-S5: Karten-API für das Personal

## Ziel
`GET /api/animal-cards` liefert alles, was die interne Slider-Karte braucht: Foto, Name, Rasse, Gehege und Ampel,
als **fertige Anzeigewerte** in einer einzigen, schnellen Abfrage.

## Entscheidungen
- F10: eigener Endpunkt + eigene Resource `AnimalCardResource`
- F11: Reihenfolge egal → stabil nach `id` (nötig für Cursor-Pagination)
- F12: Cursor-Pagination, 20 pro Seite
- F28: nur Tiere im Bestand (der Status kommt in M3; bis dahin alle nicht gelöschten Tiere)
- Eager-Load-Liste **einmal** definiert (Scope `withCardData()`) und in M2 wiederverwendet

## Akzeptanzkriterien
- [x] Scope `Animal::withCardData()` = `with(['currentPlacement.enclosure.area', 'activeConditions', 'primaryPhoto'])`
- [x] Query `ListAnimalCards(filter, cursor)` in `app/Application/Slider/Queries/`
- [x] Filter `?species=dog|cat`, `?area={id}` (FormRequest validiert)
- [x] `AnimalCardResource`: `id, name, breed, species, photo_url|null, enclosure {code, area, label}|null, health {status, label, more_count}`
- [x] `meta.next_cursor`, `meta.prev_cursor`
- [x] **N+1-Test:** die Anzahl der DB-Abfragen bleibt bei 20 Tieren konstant (`DB::enableQueryLog` o. ä.)
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
Eager Loading, verschachtelte Relationen, Query Scopes, `cursorPaginate`, Resource-Komposition

## Nicht Teil davon
Öffentliche Karte (→ M2), Authentifizierung (→ M1 schützt den Endpunkt nachträglich), Frontend (→ F1)
