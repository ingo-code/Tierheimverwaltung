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

## 04b Entscheidungen (Planung 2026-12-09)
Feature: `docs/features (was ich gerne hätte)/tierdetail.md`
Design: `docs/design/Tier-Detail/tier_detail_bearbeiten.html` + `tier_detail_bearbeiten_design.md`
- **Eine Seite** `/animals/[id]` = die bearbeitbare Tierakte wie im Design (keine extra Lese-Ansicht).
  Ersetzt die geplante Aufteilung Detail + `/edit`.
- Optik **exakt wie das HTML**: eigene Schriften (Instrument Sans + Alata) und Farben nur in diesem
  Route-Segment (wie Match-Screen, F31), eigener Kopfbereich ohne TopNav; Handy: Karten untereinander
- **Foto „Bearbeiten“** = Foto ersetzen (Dateiauswahl + Drag & Drop). Das neue Foto geht mit
  **Speichern** zusammen mit den Stammdaten an Laravel, wird geprüft (`RecognizablePhoto`) und Hauptfoto.
  Alte Fotos bleiben in der DB.
- **Foto „Löschen“** = **ganzes Tier löschen**, mit Bestätigungsdialog im Seiten-Design, danach zum Slider
- ~~Speichern → zurück zum Slider~~ → **Änderung 2026-12-09:** Speichern bleibt auf der Tierakte, zeigt
  „Gespeichert“ und lädt das Tier neu. Unter „Gewicht (kg)“ steht „Trinkwasser: …“ (fertiger Text aus
  Laravel, `water_need` in der Detail-API) – nach dem Speichern sofort mit neuem Gewicht.
  Abbrechen / Zurück-Pfeil → Slider ohne Speichern
- Einstieg: im **internen** Slider eigener Button **„Tierakte“** rechts neben dem Gesundheitsstatus
  (der Status selbst bleibt reine Anzeige; öffentliches Matching ohne Button). Farben nach dem Muster der
  HealthBox (Tint · Line · Ink) aus dem Tierakte-Design: `#D0E4DC`/50 %, `#D0E4DC`, `#104337`.
  Ziehen am Button startet keinen Swipe.
- Gehege und Gesundheitszustände zeigt die Seite nicht (nicht im Design)

## 04b Backend-Nachtrag – Akzeptanzkriterien
- [x] `PATCH /api/animals/{animal}` nimmt optional `photo` (multipart via `POST` + `_method=PATCH`),
      gleiche Prüfung wie beim Anlegen
- [x] `UpdateAnimal`: Stammdaten + neues Hauptfoto in einer Transaktion (nutzt `StoreAnimalPhoto` + `SetPrimaryPhoto`)
- [x] Feature-Tests: Foto ersetzen → neues Hauptfoto, altes bleibt; schlechtes Foto → 422, nichts geändert
- [x] Tests grün, Pint grün

## 04b Frontend – Akzeptanzkriterien
- [x] API-Client: `getAnimal`, `updateAnimal` (FormData), `deleteAnimal`; 404 → `notFound()`
- [x] Formular-Aufbereitung für Anlegen und Bearbeiten an einer Stelle (DRY)
- [x] `/animals/[id]`: Tierakte nach Design (Kopf mit Zurück, Titel, Abbrechen, Speichern; Foto-Karte;
      Stammdaten-Karte mit allen Feldern vorbelegt; Fehler aus Laravel am Feld)
- [x] Foto ersetzen per Klick oder Drag & Drop mit Vorschau
- [x] Tier löschen mit Bestätigungsdialog, danach zurück zum Slider
- [x] Button „Tierakte“ neben dem Gesundheitsstatus auf der internen Karte
- [x] Komponenten-Tests, `npm test`/`lint`/`build` grün

## Lernziel (Laravel)
Route Model Binding, `SoftDeletes` (globaler Scope, `deleted_at`), `PATCH` mit `sometimes`-Regeln,
geteilte Validierungsregeln, `whenLoaded` in Resources, `Rule::exists(...)->withoutTrashed()`

## Nicht Teil davon
Chip-Nummer (→ 05), Aufnahme/Status (→ 06), Wiederherstellen gelöschter Tiere, Rollen (→ 11),
Pflege-Oberflächen für Gehege/Gesundheit/Fotos
