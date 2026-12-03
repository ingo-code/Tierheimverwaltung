# Inkrement TS-S2: Tier einem Gehege zuweisen (mit Historie)

## Ziel
Ein Tier kann in ein Gehege gesetzt oder umgesetzt werden. Jeder Umzug bleibt nachvollziehbar (wer, wann, warum).

## Entscheidungen
- F3: Tabelle `placements` mit Historie statt `animals.enclosure_id`
- Genau **ein** aktuelles Gehege pro Tier, abgesichert durch die Datenbank
- Ein volles Gehege wird abgelehnt (Kapazität aus S1)

## Akzeptanzkriterien
- [ ] Migration `placements` (`animal_id`, `enclosure_id`, `placed_at`, `removed_at` NULL, `reason` NULL, `placed_by` NULL)
      + Partial Unique Index `UNIQUE (animal_id) WHERE removed_at IS NULL`
- [ ] `Animal::currentPlacement()` (`hasOne()->ofMany`, nur offene) und `Animal::placements()`
- [ ] Action `PlaceAnimal` (Transaktion): offenes Placement schließen (`removed_at = now`), neues anlegen
- [ ] `POST /api/animals/{animal}/placements` `{enclosure_id, reason?}` → `201`
- [ ] Gehege voll → `422` mit Meldung pro Feld; gleiches Gehege wie aktuell → `422`
- [ ] `GET /api/animals/{animal}/placements` → Verlauf, neueste zuerst
- [ ] Belegung: `Enclosure::occupiedCount()` (offene Placements) + Test
- [ ] Seeder: alle Demo-Tiere sitzen in einem passenden Gehege
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
`hasOne()->ofMany()`, DB-Transaktionen, Partial Index per `DB::statement` in der Migration, eigene Validierungsregel (Kapazität)

## Nicht Teil davon
Personal-Bezug `placed_by` mit Pflicht (erst nach Login M1), Oberfläche, Gruppendynamik/Verträglichkeit
