# Inkrement BX-1: Ein Tier pro Gehege, Größe, Soft Delete

## Ziel
Ein Gehege beherbergt genau ein Tier und hat eine Größe in m². Gelöschte Gehege verschwinden aus der Verwaltung, ihre Belegungs-Historie bleibt lesbar.

## Entscheidungen
- B1: Spalte `capacity` entfällt. Die Regel „max. 1 Tier“ sichert die **Datenbank** ab:
  Partial Unique Index `UNIQUE (enclosure_id) WHERE removed_at IS NULL` auf `placements`
  (gleiches Muster wie der bestehende Index pro Tier aus S2)
- `Enclosure::occupiedCount()`/`isFull()` werden zu **`isOccupied()`** (bei 1 Tier reicht ja/nein); `PlaceAnimal` meldet „Gehege X ist bereits belegt.“
- `Placement::enclosure()` lädt `withTrashed()`, damit der Verlauf gelöschte Gehege weiter zeigt
- Soft Delete auf `enclosures`, weil Placements per Fremdschlüssel auf das Gehege zeigen
- B2: Dev-DB wird neu geseedet

## Akzeptanzkriterien
- [x] Migration: `capacity` + Check-Constraint entfernen, `size_m2` (smallint, Pflicht, Check 1–999), `deleted_at`
- [x] Migration: Partial Unique Index auf `placements.enclosure_id` (nur offene)
- [x] `Enclosure` mit `SoftDeletes`, `isOccupied()` = hat offenes Placement; Factory mit `size_m2`
- [x] `PlaceAnimal`: belegtes Gehege → 422 „Gehege ist bereits belegt“ (Test angepasst)
- [x] `GET /api/areas` liefert `size_m2` statt `capacity`, gelöschte Gehege fehlen
- [x] Seeder: 15 Gehege (A1–A6 Hundeauslauf, B1–B6 Katzenhaus, Q1–Q3 Quarantäne) mit Größen, jedes Demo-Tier in einem eigenen, passenden Gehege, mind. 2 frei
- [x] `php artisan migrate:fresh --seed` läuft, `php artisan test` + `pint --test` grün

## Lernziel (Laravel)
Spalten per Migration ändern/entfernen, `SoftDeletes` + Route Model Binding, DB-Constraints als letzte Verteidigungslinie

## Nicht Teil davon
Füllstände (→ BX-2), neue Endpunkte (→ BX-3)
