# Inkrement 06: Pflichtfoto beim Anlegen + automatische Bildprüfung

Feature: `docs/features (was ich gerne hätte)/pictureupload.md`
Design: `docs/design/Tier-anlegen/DESIGN.md`
Baut auf: TS-S4 (Fotos speichern, WebP, Hauptfoto)

## Ziel
Beim Anlegen eines Tieres ist ein Foto Pflicht, damit jede Karteikarte ein Bild zeigt. Das Foto
wird per Drag & Drop oder per Klick ausgewählt. Das Backend prüft automatisch, ob das Foto
technisch gut genug ist, um das Tier zu erkennen, und lehnt schlechte Fotos ab.

## Entscheidungen
- **Lokale Bildprüfung** im Backend mit GD, keine KI, keine Daten nach außen.
  Sie prüft die Bildqualität, nicht, *ob* ein Tier zu sehen ist.
- Schwellwerte (an den Demo-Fotos gemessen, Bild auf 400 px lange Kante verkleinert):
  | Kriterium | Regel | Demo-Fotos | schlechte Fotos |
  |---|---|---|---|
  | Auflösung | kürzere Kante ≥ 600 px | 767–960 | – |
  | Helligkeit (Mittel 0–255) | 40–225 | 100–194 | dunkel: 2–17 |
  | Kontrast (Std.-Abw.) | ≥ 25 | 44–75 | dunkel: 6–21, einfarbig: 0 |
  | Schärfe (Varianz Laplace) | ≥ 150 | 829–7280 | unscharf: 7–64 |
- Nicht bestanden → **Speichern blockiert** (422 am Feld `photo`, eine Meldung pro Problem)
- `POST /api/animals` wird **multipart** mit Pflichtfeld `photo`. Tier und Foto werden in
  **einer Transaktion** gespeichert (kein Tier ohne Foto).
- Die Prüfung gilt auch für `POST /api/animals/{animal}/photos` (eine Regel, DRY)
- Bestandstiere ohne Foto behalten den Platzhalter, keine Nachpflege
- Aufbau nach Clean Architecture:
  - Domain (rein): `PhotoMetrics` (Messwerte) + `PhotoQuality` (Regeln → Liste von `PhotoProblem`)
  - Infrastructure: `GdPhotoAnalyzer` misst die Werte aus der Datei
  - Http: Validation Rule `RecognizablePhoto` verbindet beides
- Frontend: wiederverwendbare `FileDropzone` in `components/ui`, volle Formularbreite,
  unter „Geburtsdatum geschätzt“, über „Tier speichern“. Keine eigene Prüfung im Frontend.
- Next.js: Server-Action-Limit auf 11 MB (Laravel erlaubt 10 MB pro Foto)

## Akzeptanzkriterien
### Backend
- [x] `App\Domain\Media\PhotoMetrics` (width, height, brightness, contrast, sharpness)
- [x] `App\Domain\Media\PhotoProblem` (Enum mit deutscher Meldung) und `PhotoQuality::check(PhotoMetrics): list<PhotoProblem>`
      - Unit-Tests: gute Werte → keine Probleme; je Kriterium Grenzwert knapp drunter/drüber
- [x] `App\Infrastructure\Media\GdPhotoAnalyzer::analyze(string $path): PhotoMetrics`
      - Test: Demo-Foto → scharf/hell genug; einfarbiges Bild → Kontrast 0, Schärfe 0
- [x] Validation Rule `App\Http\Rules\RecognizablePhoto`, eine Fehlermeldung pro Problem
- [x] `StoreAnimalPhotoRequest` und `StoreAnimalRequest` nutzen die Regel;
      `photo` beim Anlegen Pflicht (`required|image|mimes:jpeg,png,webp|max:10240`),
      beim Bearbeiten (`UpdateAnimalRequest`) nicht erlaubt bzw. ignoriert
- [x] `CreateAnimal`: Tier + Hauptfoto in einer DB-Transaktion (nutzt `StoreAnimalPhoto`)
- [x] Test-Helfer `recognizablePhoto()` (GD-generiertes, scharfes Testbild)
- [x] Feature-Tests: Anlegen mit Foto → 201, Hauptfoto gesetzt, `photo_url` in Karte;
      ohne Foto → 422; unscharf/dunkel/zu klein → 422 mit Meldung, kein Tier in der DB
- [x] Bestehende Tests auf multipart + Foto umgestellt
- [x] Tests grün, Pint grün

### Frontend
- [x] `apiFetch` kann `FormData` senden (ohne JSON-Header)
- [x] `createAnimal(FormData)` + Server Action reicht das Foto durch
- [x] `FileDropzone` (ui): Klick öffnet Dateiauswahl, Drag & Drop, Hover-Zustand beim Ziehen,
      Vorschau mit Dateiname, „Anderes Foto wählen“, Fehlermeldung aus Laravel,
      barrierefrei (Tastatur, Label, `aria-describedby`)
- [x] `AnimalForm`: Feld „Foto“ (Pflicht) an der beschriebenen Stelle
- [x] `next.config.ts`: `serverActions.bodySizeLimit = "11mb"`
- [x] Vitest grün, Lint grün, Build grün

## Lernziel (Laravel)
Eigene Validation Rule (`ValidationRule`), Multipart-Requests, `DB::transaction`,
Trennung Domain (Regeln) ↔ Infrastructure (GD)

## Nicht Teil davon
KI-Erkennung, ob wirklich ein Tier auf dem Foto ist; mehrere Fotos beim Anlegen;
Zuschneiden; Foto im Bearbeiten-Formular (gibt es noch nicht)
