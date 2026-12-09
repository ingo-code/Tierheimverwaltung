# Inkrement BX-5: Gehege anlegen `/boxes/new`

Design: `docs/design/Gehäge/neues_gehege_anlegen.html` (Live-Vorschau links, Formular rechts)

## Ziel
Das Personal legt ein neues Gehege an und kann dabei direkt ein Tier hineinsetzen, das noch kein Gehege hat. Eine Live-Vorschau zeigt die Karte so, wie sie später auf der Box-Seite erscheint.

## Entscheidungen (mit dir abgestimmt, 2026-12-09)
- B13: Feld „Gehegename“ = **Code** („G1“), die Vorschau zeigt „Gehege G1“ – keine neue Spalte
- B14: „Tier zuweisen“ passt sich dem Bereich an – Laravel liefert pro Bereich die erlaubten freien Tiere (`GET /api/enclosures/form-options`)
- B15: Codes gelöschter Gehege sind **wieder verwendbar** (Partial Unique Index `WHERE deleted_at IS NULL`, `Rule::unique()->withoutTrashed()`)
- B16: Gehegegröße **1–99 m²** (neue Migration, Konstanten `Enclosure::MIN_SIZE/MAX_SIZE`)
- Regler für Wasser/Futter setzen die Start-Messwerte (Standard 100 %)
- Anlegen + Platzieren in **einer** Transaktion (Action `CreateEnclosure` nutzt `PlaceAnimal`), Regel `PlaceableAnimal` für das Tier
- Grenzen (Größe, „niedrig“ ≤ 25 %) kommen aus Laravel – das Frontend wählt nur aus
- Wiederverwendung: Live-Vorschau = `EnclosureCard` ohne Actions; `Field` + Input-Klassen aus der Tierakte → `ui/StitchField`

## Akzeptanzkriterien
- [x] `POST /api/enclosures` `{area_id, code, size_m2, animal_id?, water_level?, food_level?}` → `201` mit Karten-Daten
- [x] Code eindeutig unter aktiven Gehegen, `size_m2` 1–99, Tier frei/im Bestand/passend zum Bereich → sonst 422 pro Feld
- [x] `GET /api/enclosures/form-options` → Bereiche mit `placeable_animals`, `size`, `low_threshold`
- [x] Seite `/boxes/new` nach Design, Live-Vorschau, danach Weiterleitung auf `/boxes`
- [x] Tests grün (Backend 259, Frontend 169), Pint/Lint/Build grün, im Browser durchgespielt

## Lernziel (Laravel)
Action ruft Action auf (verschachtelte Transaktion), eigene `ValidationRule` mit Bezug auf ein anderes Feld, `Rule::unique()->withoutTrashed()`

## Nicht Teil davon
Deutsche Standard-Validierungsmeldungen (→ `docs/Global/deutsche-validierungsmeldungen.md`), Gehege bearbeiten
