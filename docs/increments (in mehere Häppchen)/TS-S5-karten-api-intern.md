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
- [ ] Scope `Animal::withCardData()` = `with(['currentPlacement.enclosure.area', 'activeConditions', 'primaryPhoto'])`
- [ ] Query `ListAnimalCards(filter, cursor)` in `app/Application/Slider/Queries/`
- [ ] Filter `?species=dog|cat`, `?area={id}` (FormRequest validiert)
- [ ] `AnimalCardResource`: `id, name, breed, species, photo_url|null, enclosure {code, area, label}|null, health {status, label, more_count}`
- [ ] `meta.next_cursor`, `meta.prev_cursor`
- [ ] **N+1-Test:** die Anzahl der DB-Abfragen bleibt bei 20 Tieren konstant (`DB::enableQueryLog` o. ä.)
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
Eager Loading, verschachtelte Relationen, Query Scopes, `cursorPaginate`, Resource-Komposition

## Nicht Teil davon
Öffentliche Karte (→ M2), Authentifizierung (→ M1 schützt den Endpunkt nachträglich), Frontend (→ F1)
