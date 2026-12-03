# Inkrement TS-S4: Fotos hochladen + WebP-Komprimierung

## Ziel
Für jedes Tier lassen sich Fotos hochladen. Sie werden platzsparend gespeichert. Eines davon ist das Hauptfoto für die Karte.

## Entscheidungen
- F8: Laravel-Filesystem, Disk `public`; beim Upload auf **max. 1200 px** Kante skalieren, als **WebP (Qualität ~80)** speichern
- Bibliothek `intervention/image` (GD-Treiber); Dateiname `animals/{animal_id}/{uuid}.webp`
- Wiederverwendbare Action `StoreCompressedImage(file, directory, disk)`. Sie wird in M1 auch für Profilfotos genutzt (DRY)
- Ohne Foto zeigt die Karte einen Platzhalter (Frontend, Farbe `#E7E5E4`)

## Akzeptanzkriterien
- [ ] `composer require intervention/image`, GD in PHP aktiv (Hinweis in `docs/setup/`)
- [ ] `php artisan storage:link`, `APP_URL` korrekt für `photo_url`
- [ ] Migration `animal_photos` (`animal_id`, `path`, `width`, `height`, `size_bytes`, `is_primary`, `sort_order`)
      + Partial Unique Index `UNIQUE (animal_id) WHERE is_primary`
- [ ] Action `StoreCompressedImage`: Unit/Feature-Test mit `Storage::fake()` und `UploadedFile::fake()->image()`.
      Das Ergebnis ist WebP und ≤ 1200 px
- [ ] Action `StoreAnimalPhoto`: das erste Foto wird automatisch Hauptfoto
- [ ] `POST /api/animals/{animal}/photos` (multipart) → `201`; Validierung `image|mimes:jpeg,png,webp|max:10240`
- [ ] `PATCH /api/animals/{animal}/photos/{photo}/primary` → wechselt das Hauptfoto (Transaktion)
- [ ] `DELETE …/photos/{photo}` → löscht Datei und Eintrag
- [ ] `Animal::primaryPhoto()`
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
File Uploads, `Storage`-Fassade + Disks, `Storage::fake()` im Test, externe Composer-Pakete, Partial Index

## Nicht Teil davon
Thumbnails, S3, Oberfläche zum Hochladen, Profilfotos (→ M1)
