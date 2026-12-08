# 🐾 Tierheim Waldblick – Tierheimverwaltung mit Tier-Matching

[![CI](https://github.com/ingo-code/Tierheimverwaltung/actions/workflows/ci.yml/badge.svg)](https://github.com/ingo-code/Tierheimverwaltung/actions/workflows/ci.yml)
![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?logo=php&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-266%20gr%C3%BCn-2ea44f)

Eine Full-Stack-Webanwendung für Tierheime: Tiere erfassen, Gehege belegen, Gesundheit im Blick behalten –
und ein **Tinder-ähnlicher Tierslider**, über den Interessent:innen „ihr“ Tier finden.

> **Vision:** Jedes Tier bekommt eine durchgängige digitale Identität – von der Aufnahme bis über die Vermittlung hinaus.
> Statt verstreuter Zettel gibt es eine zentrale Wissensbasis, die Fehlbelegungen verhindert und Entscheidungen nachvollziehbar macht.

<p align="center">
  <img src="docs/screenshots/startseite.png" alt="Startseite mit Bogen-Navigation" width="100%">
</p>

---

## Inhalt

- [Highlights](#highlights)
- [Screenshots](#screenshots)
- [Funktionen](#funktionen)
- [Architektur](#architektur)
- [Tech-Stack](#tech-stack)
- [Schnellstart](#schnellstart)
- [Tests & Qualität](#tests--qualität)
- [Arbeitsweise](#arbeitsweise)
- [Projektstruktur](#projektstruktur)
- [Roadmap](#roadmap)

---

## Highlights

| | |
|---|---|
| 🧱 **Clean Architecture in Laravel** | Schichten `Domain` → `Application` (Use Cases) → `Http`. Geschäftsregeln (z. B. erlaubte Match-Übergänge, Gehege-Belegung) liegen im Domain-Kern, nicht im Controller. |
| ✅ **Konsequent testgetrieben** | **165 Backend-Tests** (Pest, 722 Assertions) und **101 Frontend-Tests** (Vitest + Testing Library). Jedes Feature beginnt mit einem Test-Commit (`test: scaffold …`), dann folgt die Umsetzung (`feat: …`). |
| 🔀 **Klare Trennung Backend / Frontend** | Laravel enthält die gesamte Logik als REST-API, Next.js ist reine Darstellung (Server Components + Server Actions, Tokens bleiben serverseitig). |
| 💘 **Tierslider & Matching** | Swipe-Gesten (Maus, Touch, Tastatur), Match-Screen, Nachricht ans Tierheim, Status-Workflow mit Mails über Queues. |
| 🐘 **PostgreSQL-Features gezielt genutzt** | Partial Unique Indexes (z. B. „ein Tier ist immer nur in *einem* Gehege“), Cursor-Pagination, konstante Query-Anzahl per Test abgesichert (kein N+1). |
| 🖼️ **Bild-Pipeline** | Uploads werden serverseitig auf max. 1200 px verkleinert und als WebP gespeichert. |
| 🤖 **KI-gestützte Entwicklung mit Leitplanken** | Umgesetzt mit Claude Code als Pair-Programmer – gesteuert über Konzept, Inkrement-Specs und feste Regeln in [`CLAUDE.md`](CLAUDE.md). |

---

## Screenshots

| Tierübersicht (Personal) | Tier anlegen |
|---|---|
| ![Tierübersicht](docs/screenshots/tiere.png) | ![Tier anlegen](docs/screenshots/tier-anlegen.png) |

| Tierart-Auswahl (Interessent:innen) | Tierslider |
|---|---|
| ![Tierart-Auswahl](docs/screenshots/matching-auswahl.png) | ![Tierslider](docs/screenshots/tierslider.png) |

---

## Funktionen

### Für das Personal
- **Tiere** anlegen, auflisten, bearbeiten, löschen (Soft Delete) – mit Validierung über FormRequests
- **Bereiche & Gehege** verwalten; Bereiche nehmen nur passende Tierarten auf
- **Gehege-Zuweisung mit Historie** – wer war wann wo
- **Gesundheitszustände** erfassen und abschließen, verdichtet zu einer `HealthSummary` (Ampel auf der Tierkarte)
- **Fotos** hochladen, Titelbild festlegen, automatische WebP-Komprimierung
- **Matches** bestätigen oder ablehnen, **Vermittlung** abschließen (offene Matches werden automatisch abgelehnt + benachrichtigt)

### Für Interessent:innen
- Registrierung & Login (eigener Sanctum-Guard)
- **Tierart wählen → Tiere swipen** (Like / Nope), auch mobil
- **„Es ist ein Match!“**-Screen und Nachricht ans Tierheim (Mail über Queue)

### Fachliche Regeln (Beispiele aus dem Domain-Kern)
- Match-Lebenszyklus: `new → confirmed | rejected | adopted`, `confirmed → adopted | rejected`; `rejected` und `adopted` sind endgültig
- Ein Swipe pro Person und Tier; vermittelte Tiere tauchen nicht mehr auf
- Die Tierart eines Tieres ist nach dem Anlegen unveränderlich

---

## Architektur

```mermaid
flowchart LR
    subgraph Browser
        U[Personal / Interessent:innen]
    end
    subgraph Frontend["Next.js 16 (nur Darstellung)"]
        SC[Server Components<br/>+ Server Actions]
        CC[Client Components<br/>Slider, Gesten]
    end
    subgraph Backend["Laravel 12 REST-API (gesamte Logik)"]
        R[Route] --> FR[FormRequest<br/>Validierung]
        FR --> C[Controller<br/>dünn]
        C --> A[Action / Query<br/>Use Case]
        A --> D[Domain<br/>Models, Enums, Value Objects]
        A --> RES[API Resource]
    end
    DB[(PostgreSQL 17)]
    Q[[Queue → Mails]]

    U --> SC
    U --> CC
    SC -- "HTTP/JSON + Bearer-Token" --> R
    D --> DB
    A --> Q
```

**Backend-Schichten** (`backend/app/`)

| Ordner | Aufgabe | Beispiel |
|---|---|---|
| `Domain/` | Geschäftsregeln, unabhängig von HTTP | `MatchStatus::canTransitionTo()`, `Age`, `EnclosureLabel` |
| `Application/` | Use Cases (Actions schreiben, Queries lesen) | `RecordSwipe`, `MarkAnimalAdopted`, `ListCandidatesForAdopter` |
| `Http/` | Dünne Controller, Validierung, JSON-Ausgabe | `MatchingController`, `StoreSwipeRequest`, `AnimalCardResource` |

Die Fachbereiche sind nach dem Geschäft geschnitten: **Animal, Housing, Health, Media, Matching, Slider, Auth**.

Ausführliche Architektur- und Designentscheidungen: [`docs/architektur/Tierslider/ARCHITEKTUR.md`](docs/architektur/Tierslider/ARCHITEKTUR.md),
Konzept: [`docs/KONZEPT.md`](docs/KONZEPT.md), Design-System: [`docs/Design.md`](docs/Design.md).

---

## Tech-Stack

| Bereich | Technologie |
|---|---|
| Backend | Laravel 12, PHP 8.2+, Sanctum (zwei Guards), Intervention Image (GD/WebP), Queues, Mailables & Notifications |
| Frontend | Next.js 16 (App Router, Cache Components), React 19, TypeScript, Tailwind CSS 4 |
| Datenbank | PostgreSQL 17 (Docker), separate Test-Datenbank |
| Tests | Pest 3 (Feature- & Unit-Tests), Vitest + React Testing Library |
| Qualität | Laravel Pint, ESLint, GitHub Actions CI |

---

## Schnellstart

**Voraussetzungen:** Docker Desktop, PHP 8.2+ mit `pdo_pgsql` und `gd` ([Hinweise](docs/setup/php-gd-bildverarbeitung.md)), Composer, Node.js 20+.

```bash
# 1. Datenbank starten (Postgres auf Port 5433, legt auch tierheim_test an)
docker compose up -d

# 2. Backend
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed          # Demo-Tiere, Gehege, Fotos, Personal-Konto
php artisan storage:link
php artisan serve                   # → http://localhost:8000/api/health

# 3. API-Tokens für das Frontend erzeugen
php artisan staff:token mara@tierheim.test
php artisan adopter:token <email>   # nach Registrierung über POST /api/adopter/register

# 4. Frontend
cd ../frontend
npm install
cp .env.example .env.local          # Tokens aus Schritt 3 eintragen
npm run dev                         # → http://localhost:3000
```

Mehr zu den Tokens: [`docs/setup/api-token.md`](docs/setup/api-token.md).

---

## Tests & Qualität

```bash
# Backend (gegen die Datenbank tierheim_test)
cd backend
php artisan test                    # 165 Tests
./vendor/bin/pint --test            # Code-Style

# Frontend
cd frontend
npm test                            # 101 Tests
npm run lint
npm run build
```

Bei jedem Push und Pull Request laufen alle Tests, Lint und der Build automatisch in **GitHub Actions** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

---

## Arbeitsweise

Das Projekt ist bewusst als **Lernprojekt** entstanden: Laravel und Next.js lernen, indem ein realistisches Produkt
in kleinen, überprüfbaren Schritten mit einem KI-Coding-Agenten (Claude Code) gebaut wird.

1. **Konzept & Vision** – [`docs/KONZEPT.md`](docs/KONZEPT.md)
2. **Feature-Wünsche** – grob beschrieben in `docs/features (was ich gerne hätte)/`
3. **Architektur durch gezielte Fragen** – Entscheidungen F1, F2, … dokumentiert in `docs/architektur/`
4. **Design je Seite** – Vorlage + `DESIGN.md` in `docs/design/`
5. **Inkremente** – jedes Feature in kleine Häppchen geschnitten (`docs/increments (in mehere Häppchen)/`), eigener Branch je Inkrement
6. **TDD-Zyklus** – grünes Test-Gerüst → Umsetzung → Tests grün → Freigabe

Die Git-Historie spiegelt das wider: zu jedem Inkrement gibt es einen `test:`- und einen `feat:`-Commit.

---

## Projektstruktur

```
Tierheimverwaltung/
├── backend/            Laravel-REST-API (Domain, Application, Http, Tests)
├── frontend/           Next.js-App (App Router, Komponenten, API-Client, Tests)
├── docs/               Konzept, Architektur, Designs, Inkremente, Setup-Hinweise
├── docker/             Postgres-Init (Test-Datenbank)
├── docker-compose.yml  PostgreSQL 17
└── CLAUDE.md           Spielregeln für den KI-Agenten
```

---

## Roadmap

- [x] Tiere anlegen, auflisten, bearbeiten, löschen
- [x] Bereiche, Gehege, Belegung mit Historie
- [x] Gesundheit, Fotos, Tierkarten-API
- [x] Konten, Swipes, Matches, Vermittlung, Mails
- [x] Tierslider Desktop & Mobil
- [ ] Oberflächen für Login/Registrierung
- [ ] Anfragen-Übersicht für das Personal
- [ ] Pflege-Oberflächen für Gehege, Gesundheit und Fotos
- [ ] Aufnahme-Workflow (Neuzugang: wann, woher, Zustand)

---

## Bildquellen & Lizenz

Die Tierfotos der Demo-Daten stammen von Wikimedia Commons (CC0 / CC BY-SA 4.0) –
Autor:innen und Lizenzen siehe [`backend/database/seeders/photos/CREDITS.md`](backend/database/seeders/photos/CREDITS.md).

Der Quellcode steht unter der [MIT-Lizenz](LICENSE).
