# Tierslider & Matching – Übersicht der Inkremente

Architektur: `docs/architektur/Tierslider/ARCHITEKTUR.md` (F-Nummern beziehen sich darauf).
Designs: `docs/design/Tierslider/`, `docs/design/Tierart-Auswahl/`, `docs/design/Match/`.
Reihenfolge: **erst Backend, dann Frontend** (F18). Voraussetzung: Inkrement 03 (Tier anlegen & auflisten).
Nach jedem Inkrement: Freigabe-Stopp (CLAUDE.md 2.5).

| Datei | Inhalt | Hängt ab von |
|---|---|---|
| `TS-S1-bereiche-gehege.md` | Bereiche + Gehege (Stammdaten) | 03 |
| `TS-S2-gehege-zuweisen.md` | Tier einem Gehege zuweisen, mit Historie | S1 |
| `TS-S2b-tierarten-bereiche.md` | Bereiche nehmen nur bestimmte Tierarten auf (Nachtrag) | S2 |
| `TS-S3-gesundheit.md` | Gesundheitszustände + `HealthSummary` | 03 |
| `TS-S4-fotos.md` | Fotos hochladen + WebP-Komprimierung | 03 |
| `TS-S5-karten-api-intern.md` | `GET /api/animal-cards` | S2, S3, S4 |
| `TS-M1-konten.md` | Login Personal + Registrierung/Login Interessent:innen | S4 (Bild-Action) |
| `TS-M2-swipes.md` | Tierarten-Zähler, Kandidaten, Swipes | M1, S5 |
| `TS-M3-matches.md` | Matches bestätigen/ablehnen, Vermittlung | M2 |
| `TS-M4-mails.md` | Nachricht ans Tierheim + Ablehnungs-Mail | M3 |
| `TS-F1-slider-desktop.md` | Slider Desktop (intern + öffentlich) | S5, M2 |
| `TS-F2-auswahl-match-screen.md` | Tierart-Auswahl + Match-Screen | F1, M3 |
| `TS-F3-handy.md` | Alle Screens für das Handy | F2 |

## Laravel-/Next-Lernziele im Überblick
Relationen (`hasMany`, `ofMany`), Partial Unique Indexes (Postgres), Enums, Value Objects, Datei-Uploads + `Storage`,
Eager Loading, Cursor-Pagination, Sanctum mit zwei Guards, Policies, Transaktionen, Mailables, Notifications, Queues,
Client Components mit Gesten, `next/font` pro Route-Segment.

## Bewusst nicht enthalten (fehlende Designs → erst Design, dann Inkrement)
- Oberflächen für **Login/Registrierung** (Personal und Interessent:innen)
- Liste **„Eingegangene Anfragen“** für das Personal (Bestätigen/Ablehnen)
- Pflege-Oberflächen für **Gehege, Gesundheit, Fotos**

Bis diese Designs da sind, werden die Funktionen per API (Feature-Tests) und Seeder genutzt.

## Abweichung vom Lernpfad in `KONZEPT.md`
- Login (dort Inkrement 10) wird mit **M1** vorgezogen.
- Ein minimaler Tier-Status (`in_shelter` | `adopted`) kommt mit **M3**. Inkrement 06 (Aufnahme) erweitert ihn später.
