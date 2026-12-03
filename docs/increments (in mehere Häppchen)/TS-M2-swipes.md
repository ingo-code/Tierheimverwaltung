# Inkrement TS-M2: Tierarten, Kandidaten und Swipes

## Ziel
Eine angemeldete Person sieht pro Tierart, wie viele neue Tiere warten, bekommt passende Karten und kann
„Passt nicht“ oder „Interessiert“ wählen. Jede Entscheidung ist endgültig.

## Entscheidungen
- F24: keine Passungs-Berechnung, nur nach Tierart unterschieden
- F19: öffentliche Karte `PublicAnimalCardResource` ohne Gehege und Diagnose
- F21: `pass` (links) / `like` (rechts)
- F22: kein Rückgängig → `UNIQUE (adopter_id, animal_id)`, Duplikat → `409`
- Ein Like erzeugt automatisch einen Match `new` (Tabelle aus M3 wird hier schon angelegt, damit `RecordSwipe` vollständig ist)

## Akzeptanzkriterien
- [x] Enum `Decision`, Migration `swipes` (`adopter_id`, `animal_id`, `decision`, `created_at`) + Unique
- [x] Enum `MatchStatus` (`new|confirmed|rejected|adopted`), Migration `matches`
      (`swipe_id` unique, `adopter_id`, `animal_id`, `status`, `rejection_reason` NULL, `handled_by` NULL, `handled_at` NULL, `seen_by_adopter_at` NULL)
- [x] `GET /api/matching/species` → `[{species, label: "Hunde"|"Katzen", open_count}]`; `open_count` zählt nur noch nicht geswipte Tiere
- [x] Query `ListCandidatesForAdopter` (nutzt `withCardData()` aus S5 + `whereDoesntHave('swipes', …)`), Cursor-Pagination
- [x] `GET /api/matching/candidates?species=dog` → `PublicAnimalCardResource`. Ein Test belegt: **kein** `enclosure`, keine Diagnose im JSON
- [x] Action `RecordSwipe` (Transaktion): Swipe speichern, bei `like` einen Match `new` anlegen
- [x] `POST /api/matching/swipes` `{animal_id, decision}` → `201`; zweiter Swipe auf dasselbe Tier → `409`;
      unbekannte Entscheidung/unbekanntes Tier → `422`
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
`whereDoesntHave`, Unique Constraints + Fehlerbehandlung (`409`), `withCount`, zwei Resources für dasselbe Model

## Nicht Teil davon
Bestätigen/Ablehnen (→ M3), Vermittlung (→ M3, F28: `410 Gone`), Frontend
