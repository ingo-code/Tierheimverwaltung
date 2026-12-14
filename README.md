# 🐾 Tierheim Waldblick – Tierheimverwaltung mit Tier-Matching

[![CI](https://github.com/ingo-code/Tierheimverwaltung/actions/workflows/ci.yml/badge.svg)](https://github.com/ingo-code/Tierheimverwaltung/actions/workflows/ci.yml)
![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?logo=php&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-539%20gr%C3%BCn-2ea44f)

Eine Full-Stack-Webanwendung für Tierheime: Tiere erfassen, Gehege belegen, Gesundheit im Blick behalten –
und ein **Tinder-ähnlicher Tierslider**, über den Interessent:innen „ihr“ Tier finden.

**▶ Live-Demo: [tierheim.ingos-portfolio.de](https://tierheim.ingos-portfolio.de/)** – Gehege ansehen und Tiere swipen geht ohne Anmeldung.
Bitte keine echten Daten eintragen; die Demo setzt sich stündlich zurück.

> **Vision:** Jedes Tier bekommt eine durchgängige digitale Identität – von der Aufnahme bis über die Vermittlung hinaus.
> Statt verstreuter Zettel gibt es eine zentrale Wissensbasis, die Fehlbelegungen verhindert und Entscheidungen nachvollziehbar macht.

<p align="center">
  <img src="docs/screenshots/startseite.png" alt="Startseite mit Bogen-Navigation" width="100%">
</p>

---

## Inhalt

- [Die Idee](#die-idee)
- [Highlights](#highlights)
- [Screenshots](#screenshots)
- [Funktionen](#funktionen)
- [Architektur & Architekturentscheidungen](#architektur--architekturentscheidungen)
- [Tech-Stack](#tech-stack)
- [Demo mit einem Befehl starten](#demo-mit-einem-befehl-starten)
- [Entwicklungsumgebung einrichten](#entwicklungsumgebung-einrichten)
- [Qualitätssicherung](#qualitätssicherung)
- [Vorgehen & eingesetzte KI-Werkzeuge](#vorgehen--eingesetzte-ki-werkzeuge)
- [Bekannte Grenzen der Demo](#bekannte-grenzen-der-demo)
- [Projektstruktur](#projektstruktur)
- [Roadmap](#roadmap)

---

## Die Idee

Im Tierheim-Alltag liegt das Wissen über ein Tier oft verstreut: auf Zetteln am Gehege, in Ordnern, in den Köpfen
einzelner Mitarbeitender. Wer gerade wo untergebracht ist, welches Tier besondere Pflege braucht und wer sich für
welches Tier interessiert, ist schwer zu überblicken.

Die Demo setzt an zwei Stellen an:

1. **Verwaltung für das Personal** – jedes Tier hat eine zentrale digitale Akte (Stammdaten, Fotos, Gesundheit,
   Gehege mit Historie). Fachliche Regeln verhindern Fehlbelegungen, z. B. dass eine Katze in einem Hundebereich landet.
2. **Tierslider für Interessent:innen** – statt einer langen Liste wischen Interessierte wie bei einer Dating-App
   durch die Tiere. Ein „Like“ wird zum Match, das Personal bestätigt es, und die Person kann dem Tierheim direkt
   schreiben. So kommt der erste Kontakt niedrigschwellig zustande, und das Personal behält die Kontrolle.

---

## Highlights

| | |
|---|---|
| 🧱 **Clean Architecture in Laravel** | Schichten `Domain` → `Application` (Use Cases) → `Http`. Geschäftsregeln (z. B. erlaubte Match-Übergänge, Gehege-Belegung) liegen im Domain-Kern, nicht im Controller. |
| ✅ **Konsequent testgetrieben** | **293 Backend-Tests** (Pest, 1177 Assertions) und **246 Frontend-Tests** (Vitest + Testing Library). Jedes Feature beginnt mit einem Test-Commit (`test: scaffold …`), dann folgt die Umsetzung (`feat: …`). |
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

## Architektur & Architekturentscheidungen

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

### Wichtige Entscheidungen und ihre Gründe

| Entscheidung | Begründung |
|---|---|
| **Laravel als reine REST-API, Next.js nur für die Darstellung** | Die gesamte Logik liegt an einer Stelle und wird dort getestet. Das Frontend lässt sich austauschen (z. B. später eine App), ohne Regeln doppelt zu bauen. |
| **Schichten `Domain` → `Application` → `Http`, Abhängigkeiten nur nach innen** | Geschäftsregeln (Match-Übergänge, Gehege-Belegung, Tierart pro Bereich) hängen nicht von HTTP oder Framework ab und sind ohne Controller testbar. Controller bleiben dünn. |
| **Ordner nach Fachbereichen** (Animal, Housing, Health, Media, Matching, …) | Alles zu einem Thema liegt zusammen. Eine neue Anforderung betrifft meist nur einen Ordner. |
| **Actions (schreiben) und Queries (lesen) als Use Cases** | Jeder Use Case hat genau eine Aufgabe und einen sprechenden Namen (`RecordSwipe`, `MarkAnimalAdopted`). |
| **PostgreSQL statt MySQL/SQLite** | Partial Unique Indexes sichern Regeln direkt in der Datenbank ab (ein Tier ist immer nur in einem Gehege, ein Swipe pro Person und Tier). Tests laufen gegen dieselbe Datenbank wie die Entwicklung. |
| **Sanctum mit zwei getrennten Guards** (`web` fürs Personal, `adopter` für Interessent:innen) | Personal und Interessent:innen sind fachlich verschiedene Nutzergruppen mit eigenen Daten. Eine Verwechslung der Rechte ist so technisch ausgeschlossen. |
| **Tokens bleiben serverseitig** (Server Components / Server Actions) | Der Browser sieht nie ein API-Token. |
| **Gehege-Zuweisung als Historie** (`placements`) statt nur aktuelles Gehege | Nachvollziehbar, wer wann wo war, z. B. für Hygiene und Krankheitsfälle. |
| **Mails über Queues** | Requests bleiben schnell. Fällt der Mailversand aus, wird er wiederholt. |
| **Bewusst einfaches Matching** (nur nach Tierart, kein Score) | „So einfach wie möglich“: erst prüfen, ob das Konzept trägt, statt einen Algorithmus auf Vorrat zu bauen. |

Ausführliche Architektur- und Designentscheidungen: [`docs/architektur/Tierslider/ARCHITEKTUR.md`](docs/architektur/Tierslider/ARCHITEKTUR.md),
Tier-Like einfach und fachlich erklärt: [`docs/architektur/Tierslider/Tier-Like.md`](docs/architektur/Tierslider/Tier-Like.md),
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

## Demo mit einem Befehl starten

Nötig ist nur Docker – kein PHP, kein Node, keine `.env`:

```bash
git clone https://github.com/ingo-code/Tierheimverwaltung.git
cd Tierheimverwaltung
docker compose -f docker-compose.demo.yml up --build   # → http://localhost:3000
```

Der erste Start baut das Image und dauert einige Minuten. Datenbank, Demo-Tiere, Fotos und Zugänge richtet der
Container selbst ein; das Passwort für den Personal-Login steht im Log (Zeile „Personal-Login“). Die Daten sind Wegwerfdaten: Jeder Start beginnt frisch. Ist Port 3000 belegt, hilft `DEMO_PORT=3100`.
Wie dasselbe Image auf einem Server läuft, steht in [`docs/setup/live-demo.md`](docs/setup/live-demo.md).

---

## Entwicklungsumgebung einrichten

**Voraussetzungen:** Docker Desktop, PHP 8.2+ mit `pdo_pgsql` und `gd` ([Hinweise](docs/setup/php-gd-bildverarbeitung.md)), Composer, Node.js 20+.

```bash
# 1. Datenbank starten (Postgres auf Port 5433, legt auch tierheim_test an)
cp .env.example .env               # POSTGRES_PASSWORD frei wählen
docker compose up -d

# 2. Backend
cd backend
composer install
cp .env.example .env               # DB_PASSWORD = POSTGRES_PASSWORD, optional DEMO_STAFF_PASSWORD
php artisan key:generate
php artisan migrate --seed          # Demo-Tiere, Gehege, Fotos, Personal-Konto (Passwort wird ausgegeben, falls nicht gesetzt)
php artisan storage:link
php artisan serve                   # → http://localhost:8000/api/health

# 3. Frontend
cd ../frontend
npm install
cp .env.example .env.local
npm run dev                         # → http://localhost:3000
```

Personal meldet sich unter `/login` als `mara@tierheim.test` an. Mehr dazu: [`docs/setup/api-token.md`](docs/setup/api-token.md).

---

## Qualitätssicherung

- **Testgetrieben (TDD):** Jedes Inkrement beginnt mit einem Test-Commit (`test: scaffold …`), danach folgt die
  Umsetzung (`feat: …`). Merge erst, wenn alle Tests grün sind.
- **Backend:** 274 Pest-Tests. Feature-Tests prüfen die API von außen (Validierung, Rechte, Statuscodes, JSON-Form),
  Unit-Tests die Domain-Regeln. Sie laufen gegen eine echte PostgreSQL-Testdatenbank, damit Constraints mitgeprüft werden.
- **Performance-Regressionen:** Tests prüfen die Anzahl der SQL-Queries (kein N+1).
- **Frontend:** 222 Vitest-Tests mit React Testing Library (Komponenten, Swipe-Gesten, Formulare, API-Client).
- **Statische Prüfung:** Laravel Pint (Code-Style), ESLint, TypeScript-Build.
- **CI:** GitHub Actions führt bei jedem Push und Pull Request Tests, Lint und Build für Backend und Frontend aus.
- **Review:** Jedes Inkrement wird nach der Umsetzung von mir geprüft und erst dann freigegeben. KI-Code wird nicht ungesehen übernommen.
- **Keine Geheimnisse im Repository:** Passwörter kommen aus `.env`-Dateien, die nicht versioniert werden.

```bash
# Backend (gegen die Datenbank tierheim_test)
cd backend
php artisan test                    # 293 Tests
./vendor/bin/pint --test            # Code-Style

# Frontend
cd frontend
npm test                            # 246 Tests
npm run lint
npm run build
```

Bei jedem Push und Pull Request laufen alle Tests, Lint und der Build automatisch in **GitHub Actions** ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

---

## Vorgehen & eingesetzte KI-Werkzeuge

### Eingesetzte KI-Werkzeuge

| Werkzeug | Wofür |
|---|---|
| **Claude Code** (Anthropic) | Pair-Programmer im Terminal: Konzept und Architektur in Frage-Antwort-Runden schärfen, Inkremente schneiden, Tests und Code schreiben, Reviews, Dokumentation. Gesteuert über feste Regeln in [`CLAUDE.md`](CLAUDE.md) (TDD, Logik nur im Backend, DRY, kein Push auf `main` ohne Freigabe). |
| **Google Stitch** | Design-Vorlagen je Seite (HTML + Bild), die als verbindliche Vorgabe in `docs/design/` liegen und im Frontend umgesetzt werden. |

### Vorgehen

Das Projekt ist bewusst auch als **Lernprojekt** entstanden: Laravel und Next.js lernen, indem ein realistisches Produkt
in kleinen, überprüfbaren Schritten mit KI-Unterstützung gebaut wird. Die Entscheidungen treffe ich, die KI setzt um
und erklärt neue Konzepte.

1. **Konzept & Vision** – [`docs/KONZEPT.md`](docs/KONZEPT.md)
2. **Feature-Wünsche** – grob beschrieben in `docs/features (was ich gerne hätte)/`
3. **Architektur durch gezielte Fragen** – Entscheidungen F1, F2, … dokumentiert in `docs/architektur/`
4. **Design je Seite** – Vorlage + `DESIGN.md` in `docs/design/`
5. **Inkremente** – jedes Feature in kleine Häppchen geschnitten (`docs/increments (in mehere Häppchen)/`), eigener Branch je Inkrement
6. **TDD-Zyklus** – grünes Test-Gerüst → Umsetzung → Tests grün → Freigabe

Die Git-Historie spiegelt das wider: zu jedem Inkrement gibt es einen `test:`- und einen `feat:`-Commit.

---

## Bekannte Grenzen der Demo

- **E-Mail-Adressen sind ungeprüft:** Bei der Registrierung gibt es keine Bestätigungsmail und kein „Passwort vergessen“.
  Neue Personal-Konten gibt deshalb vorhandenes Personal frei.
- **Teilweise nur API:** Gesundheitszustände pflegen, Matches ablehnen und Tiere vermitteln geht bisher nur über die API.
- **Keine Rollen:** Alle Mitarbeitenden haben bewusst dieselben Rechte (F34).
- **Nur Hunde und Katzen**, Matching nur nach Tierart, ohne Passungs-Score.
- **Mails landen lokal im Log** (`MAIL_MAILER=log`). Für echten Versand muss ein SMTP-Dienst eingetragen werden.
- **Gemeinsame Demo-Daten:** Alle Besucher:innen des Demo-Containers sehen dieselben Tiere und Gehege.
  Fotos liegen auf der lokalen Disk, nicht in einem Objektspeicher.
- **Aufnahme-Workflow** (Neuzugang mit Herkunft und Zustand) und Datenschutzfunktionen (z. B. Löschung von Konten)
  sind noch nicht umgesetzt.
- **PostgreSQL ist Pflicht**, weil einige Regeln über Postgres-spezifische Indizes abgesichert sind.

---

## Projektstruktur

```
Tierheimverwaltung/
├── backend/            Laravel-REST-API (Domain, Application, Http, Tests)
├── frontend/           Next.js-App (App Router, Komponenten, API-Client, Tests)
├── docs/               Konzept, Architektur, Designs, Inkremente, Setup-Hinweise
├── docker/             Postgres-Init (Test-Datenbank), Demo-Image
├── docker-compose.yml  PostgreSQL 17 für die Entwicklung
├── docker-compose.demo.yml  Komplette Demo in einem Container
└── CLAUDE.md           Spielregeln für den KI-Agenten
```

---

## Roadmap

- [x] Tiere anlegen, auflisten, bearbeiten, löschen
- [x] Bereiche, Gehege, Belegung mit Historie
- [x] Gesundheit, Fotos, Tierkarten-API
- [x] Konten, Swipes, Matches, Vermittlung, Mails
- [x] Tierslider Desktop & Mobil
- [x] Oberflächen für Login/Registrierung
- [x] Anfragen-Übersicht für das Personal („Match freischalten“)
- [x] Box-Verwaltung: Gehege anlegen, löschen, auffüllen, Tier zuweisen
- [ ] Oberflächen für Gesundheit, Ablehnung und Vermittlung
- [ ] Aufnahme-Workflow (Neuzugang: wann, woher, Zustand)

---

## Bildquellen & Lizenz

Die Tierfotos der Demo-Daten stammen von Wikimedia Commons (CC0 / CC BY-SA 4.0) –
Autor:innen und Lizenzen siehe [`backend/database/seeders/photos/CREDITS.md`](backend/database/seeders/photos/CREDITS.md).

Der Quellcode steht unter der [MIT-Lizenz](LICENSE).
