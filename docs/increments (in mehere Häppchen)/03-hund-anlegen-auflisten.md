# Inkrement 03: Hund anlegen & auflisten

Geteilt in **03a Backend** und **03b Frontend**, mit Freigabe-Stopp dazwischen.

## Entscheidungen (Planung 2026-11-29)
- Code & API auf **Englisch** (Model `Animal`, `/api/animals`), Oberflächentexte deutsch
- Tierart: Feld `species`, vorerst nur `dog`
- Felder: `name`* , `breed`* (Freitext), `sex`* (`male` | `female` | `unknown`), `color` (Freitext),
  `birth_date` (optional) + `birth_date_estimated` (ja/nein) — * = Pflicht
- Altersanzeige rechnet das Backend aus (`age_label`, z. B. „ca. 3 Jahre“, „5 Monate“)
- Liste: neueste zuerst, 20 pro Seite
- Validierungsmeldungen vorerst englisch (Laravel-Standard)
- Frontend spricht serverseitig mit Laravel (Server Actions + zentraler API-Client), kein CORS
- Formular auf eigener Seite `/animals/new`; `/animals` zeigt vorerst eine schlichte Liste
  (wird später durch den Tier-Slider ersetzt)
- 10 Demo-Hunde per Seeder

## 03a Backend – Akzeptanzkriterien
- [ ] Migration `animals` mit allen Feldern, Enums `Species`, `Sex`
- [ ] `POST /api/animals` legt einen Hund an → `201` + JSON des Hundes
- [ ] Validierung (FormRequest): Pflichtfelder, `sex` nur erlaubte Werte, `birth_date` nicht in der Zukunft,
      Texte max. 100 Zeichen → bei Fehlern `422` mit Fehlern pro Feld
- [ ] `species` optional, Standard `dog`
- [ ] `GET /api/animals` → neueste zuerst, 20 pro Seite, mit `meta`/`links` zur Pagination
- [ ] JSON-Form über API Resource, inkl. `age_label`
- [ ] Logik in Action `CreateAnimal`, Controller dünn; Altersberechnung als Value Object `Age` (Unit-Tests)
- [ ] Factory + Seeder mit 10 Demo-Hunden
- [ ] `php artisan test` und `pint --test` grün

## 03b Frontend – Akzeptanzkriterien
- [ ] Zentraler API-Client `src/lib/api` (Basis-URL aus Umgebungsvariable)
- [ ] `/animals`: Liste (Name, Rasse, Geschlecht, Alter), Button „Hund anlegen“, Pagination
- [ ] `/animals/new`: Formular, Fehler aus Laravel pro Feld anzeigen, nach Erfolg zurück zur Liste
- [ ] Komponenten-Tests, `npm test`/`lint`/`build` grün

## Lernziel (Laravel)
Migration, Eloquent Model + Casts, PHP-Enums, Factory, Seeder, FormRequest, API Resource,
Pagination, Value Object

## Nicht Teil davon
Detail/Bearbeiten/Löschen (→ 04), Chip-Nummer (→ 05), Status/Aufnahme (→ 06), Suche/Filter (→ 13),
Tier-Slider, Bilder, Box-Zuordnung
