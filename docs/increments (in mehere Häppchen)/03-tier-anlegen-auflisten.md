# Inkrement 03: Tier (Hund/Katze) anlegen & auflisten

Geteilt in **03a Backend** und **03b Frontend**, mit Freigabe-Stopp dazwischen.

## Entscheidungen (Planung 2026-11-29)
- Code & API auf **Englisch** (Model `Animal`, `/api/animals`), Oberflächentexte deutsch
- ~~Tierart: Feld `species`, vorerst nur `dog`~~
- **2026-12-03 (Tierslider F9): `species` = `dog` | `cat`, Pflichtfeld** (siehe `docs/architektur/Tierslider/ARCHITEKTUR.md`)
- Felder: `name`* , `breed`* (Freitext), `sex`* (`male` | `female` | `unknown`), `color` (Freitext),
  `birth_date` (optional) + `birth_date_estimated` (ja/nein) — * = Pflicht
- Altersanzeige rechnet das Backend aus (`age_label`, z. B. „ca. 3 Jahre“, „5 Monate“)
- Liste: neueste zuerst, 20 pro Seite
- Validierungsmeldungen vorerst englisch (Laravel-Standard)
- Frontend spricht serverseitig mit Laravel (Server Actions + zentraler API-Client), kein CORS
- Formular auf eigener Seite `/animals/new`; `/animals` zeigt vorerst eine schlichte Liste
  (wird später durch den Tier-Slider ersetzt)
- 10 Demo-Tiere per Seeder (6 Hunde, 4 Katzen)

## 03a Backend – Akzeptanzkriterien
- [x] Migration `animals` mit allen Feldern, Enums `Species` (`dog`|`cat`), `Sex`
- [x] `POST /api/animals` legt ein Tier an → `201` + JSON des Tieres
- [x] Validierung (FormRequest): Pflichtfelder, `sex` nur erlaubte Werte, `birth_date` nicht in der Zukunft,
      Texte max. 100 Zeichen → bei Fehlern `422` mit Fehlern pro Feld
- [x] `species` Pflicht, nur `dog` oder `cat`
- [x] `GET /api/animals` → neueste zuerst, 20 pro Seite, mit `meta`/`links` zur Pagination
- [x] JSON-Form über API Resource, inkl. `age_label`
- [x] Logik in Action `CreateAnimal`, Controller dünn; Altersberechnung als Value Object `Age` (Unit-Tests)
- [x] Factory (mit States `dog()`/`cat()`) + Seeder mit 6 Hunden und 4 Katzen
- [x] `php artisan test` und `pint --test` grün

## 03b Frontend – Akzeptanzkriterien
- [x] Zentraler API-Client `src/lib/api` (Basis-URL aus Umgebungsvariable)
- [x] `/animals`: Liste (Name, Tierart, Rasse, Geschlecht, Alter), Button „Tier anlegen“, Pagination
- [x] `/animals/new`: Formular, Fehler aus Laravel pro Feld anzeigen, nach Erfolg zurück zur Liste
- [x] Komponenten-Tests, `npm test`/`lint`/`build` grün

## Lernziel (Laravel)
Migration, Eloquent Model + Casts, PHP-Enums, Factory, Seeder, FormRequest, API Resource,
Pagination, Value Object

## Nicht Teil davon
Detail/Bearbeiten/Löschen (→ 04), Chip-Nummer (→ 05), Status/Aufnahme (→ 06), Suche/Filter (→ 13),
Tier-Slider, Bilder, Box-Zuordnung
