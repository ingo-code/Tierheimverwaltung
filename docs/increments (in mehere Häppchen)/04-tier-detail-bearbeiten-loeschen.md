# Inkrement 04: Tier-Detail, bearbeiten, löschen (Soft Delete)

Geteilt in **04a Backend** und **04b Frontend**, mit Freigabe-Stopp dazwischen.
04b startet erst, wenn das Design vorliegt (`docs/design/Tier-Detail/` mit HTML/Bild + `DESIGN.md`).

## Entscheidungen (Planung 2026-12-07)
- **Detail** zeigt Stammdaten **plus** vorhandene Daten (nur lesend): aktuelles Gehege, Gesundheits-Ampel
  mit offenen Zuständen, Fotos
- **Bearbeiten** per `PATCH` – nur mitgeschickte Felder ändern sich, gleiche Regeln wie beim Anlegen (DRY)
- **Tierart** ist änderbar, **außer** das Tier sitzt in einem Gehege (Bereiche nehmen nur bestimmte Arten auf,
  TS-S2b) → `422` mit Fehler am Feld `species`
- **Löschen = Soft Delete, „nur ausblenden“:**
  - Tier verschwindet aus Liste, Detail (404), Slider, Matching-Kandidaten und Tierart-Zählern
  - offene Gehege-Zuweisung wird beendet (`removed_at`), damit der Platz frei wird
  - Gehege-Historie, Gesundheit, Fotos, Swipes und Matches bleiben in der DB
  - Matches zu gelöschten Tieren tauchen in keiner Liste mehr auf und sind nicht mehr bearbeitbar (404)
  - Swipes auf gelöschte Tiere → `422`
  - **keine Mails**
- Wiederherstellen (Restore) gibt es vorerst nicht

## 04a Backend – Akzeptanzkriterien
- [x] `GET /api/animals/{animal}` → `200` mit Stammdaten + `enclosure`, `health` (Ampel + offene Zustände), `photos`
- [x] Liste `GET /api/animals` bleibt unverändert (keine zusätzlichen Felder / Abfragen)
- [x] `PATCH /api/animals/{animal}` → `200` mit aktualisiertem Tier; Validierung wie beim Anlegen (Regeln geteilt)
- [x] Tierart-Wechsel bei Tier im Gehege → `422` (`errors.species`)
- [x] `DELETE /api/animals/{animal}` → `204`; Soft Delete; offene Gehege-Zuweisung beendet
- [x] Gelöschte Tiere: 404 bei Detail/Bearbeiten/Löschen; nicht in Liste, Karten, Kandidaten, Zählern
- [x] Matches gelöschter Tiere: nicht in `GET /api/matches` und `unseen`, Bearbeiten/Gesehen/Nachricht → 404
- [x] Swipe auf gelöschtes Tier → `422`
- [x] Logik in Actions `UpdateAnimal`, `DeleteAnimal`, Query `ShowAnimal`; Controller dünn
- [x] Nur Personal (Token mit Ability `staff`); Rechte werden **vor** dem Route Model Binding geprüft
      (sonst verrät ein 404 Interessent:innen, welche Tier-IDs es gibt)
- [x] `php artisan test` und `pint --test` grün

## 04b Frontend – Akzeptanzkriterien (wartet auf Design)
- [ ] `/animals/[id]`: Detailseite nach Design
- [ ] `/animals/[id]/edit`: Formular – Formular von `/animals/new` wiederverwenden
- [ ] Löschen mit Bestätigung, danach zurück zur Liste
- [ ] Einträge in `/animals` verlinken auf die Detailseite
- [ ] Komponenten-Tests, `npm test`/`lint`/`build` grün

## Lernziel (Laravel)
Route Model Binding, `SoftDeletes` (globaler Scope, `deleted_at`), `PATCH` mit `sometimes`-Regeln,
geteilte Validierungsregeln, `whenLoaded` in Resources, `Rule::exists(...)->withoutTrashed()`

## Nicht Teil davon
Chip-Nummer (→ 05), Aufnahme/Status (→ 06), Wiederherstellen gelöschter Tiere, Rollen (→ 11),
Pflege-Oberflächen für Gehege/Gesundheit/Fotos
