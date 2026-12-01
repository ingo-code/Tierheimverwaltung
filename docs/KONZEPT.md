# Konzept: Tierheimverwaltung – Laravel Bootcamp mit Agent-Harness

> Status: **Plan / Konzept** – es wird noch kein Code geschrieben.
> Ziel: Laravel + PHP lernen, indem ein Demo-Projekt Schritt für Schritt mit einem Coding-Agenten (Claude Code) umgesetzt wird.

---

## 1. Vision

Eine schlanke Verwaltungssoftware für Tierheime:

- **Neuzugänge** schnell erfassen (Aufnahme: wann, woher, Zustand)
- **Bestandshunde** übersichtlich verwalten (Liste, Suche, Detailansicht)
- **Chip-Nummer** und **Medikamente** sind pro Tier immer sichtbar
- Später: Vermittlung, Tierarzttermine, Futterpläne

Lernziel ist wichtiger als Funktionsumfang: Jedes Feature ist so klein geschnitten, dass ein Laravel-Konzept daran gelernt wird.

---

## 2. Projektstruktur (3 Projekte, ein Repository)

```
Tierheimverwaltung/
├── CLAUDE.md                # Spielregeln für den Agenten (kurz!)
├── backend/                 # Laravel – gesamte Logik, REST-API
├── frontend/                # Next.js – nur Darstellung, keine Logik
└── docs/                    # Agent-Docs: das "Gedächtnis" des Projekts
    ├── KONZEPT.md           # dieses Dokument
    ├── architektur/
    │   ├── backend.md
    │   └── frontend.md
    ├── Design.md            # Design-System (Farben, Komponenten, Abstände)
    ├── features/            # was ich gerne hätte (Wunschliste, grob)
    ├── increments/          # Features in Häppchen geschnitten (umsetzbar)
    └── Tasks/               # Kleinigkeiten, die übrig bleiben
```

**Grundsatz:** Logik nur im Backend. Das Frontend ruft die API auf und zeigt an. Validierung, Berechnungen, Regeln → Laravel.

---

## 3. Ziel-Architektur

### Backend (Laravel, Clean Architecture)

Laravel bringt eine MVC-Struktur mit. Für Clean Code legen wir eine klare Schichtung darüber, ohne gegen das Framework zu arbeiten:

```
backend/app/
├── Domain/              # Kern: Entities/Models, Value Objects (ChipNummer), Regeln
│   └── Tier/
├── Application/         # Use Cases / Actions: "NimmTierAuf", "VerabreicheMedikament"
│   └── Tier/Actions/
├── Infrastructure/      # Repositories, externe Dienste
└── Http/                # Controller (dünn!), FormRequests, API Resources
```

Datenfluss:

```
Next.js  →  HTTP/JSON  →  Route  →  FormRequest (Validierung)
         →  Controller (dünn)  →  Action (Use Case)  →  Model/Repository  →  DB
         ←  API Resource (JSON-Form)  ←
```

| Baustein | Laravel-Werkzeug | Lerninhalt |
|---|---|---|
| Datenbank-Schema | Migrations | Versionierte DB-Struktur |
| Daten | Eloquent Models, Relationen | ORM, `hasMany`, `belongsTo` |
| Testdaten | Factories, Seeders | Realistische Demo-Daten |
| Eingaben prüfen | FormRequests | Validierung zentral |
| JSON-Ausgabe | API Resources | API-Vertrag stabil halten |
| Logik | Action-Klassen | Single Responsibility |
| Login | Sanctum (SPA-Auth) | Auth mit separatem Frontend |
| Tests | Pest (Feature + Unit) | TDD |

### Frontend (Next.js)

- App Router, TypeScript
- Ein zentraler API-Client (`lib/api`) – kein `fetch` verstreut im Code (DRY)
- Wiederverwendbare UI-Komponenten in `components/ui` gemäß `Design.md`
- Keine Geschäftslogik, nur Darstellung und Formular-Handling

---

## 4. Domänenmodell (erste Version)

```
Tier (Hund)
 ├── id, name, rasse, geschlecht, geburtsdatum (ca.), farbe
 ├── status: aufgenommen | im_bestand | vermittelt | verstorben
 ├── chip (1:1)        → chip_nummer (15-stellig, ISO 11784), implantiert_am
 ├── aufnahme (1:1)    → datum, herkunft (Fundtier/Abgabe/Beschlagnahme), notiz
 └── medikationen (1:n)
       ├── medikament (n:1) → name, wirkstoff, einheit
       ├── dosis, intervall, start, ende
       └── gaben (1:n)      → verabreicht_am, verabreicht_von
```

Bewusst klein gehalten. Weitere Tierarten (Katzen …) kommen erst, wenn Hunde fertig sind – das Modell heißt aber schon `Tier`, damit es generalisierbar bleibt.

---

## 5. Arbeitsweise mit dem Agenten (Harness-Programmierung)

### 5.1 Grundidee

Der Agent ist schnell, vergisst aber zwischen Sitzungen alles. Darum steht das Wissen **nicht im Chat, sondern in Dateien**:

| Datei | Rolle |
|---|---|
| `CLAUDE.md` | Kurze, harte Regeln (TDD, kein Push auf main, Logik im Backend) |
| `docs/architektur/*` | Wie der Code aufgebaut ist – der Agent liest das vor dem Coden |
| `docs/features/` | Grobe Wünsche in eigenen Worten |
| `docs/increments/` | Ein Feature, zerlegt in Häppchen mit Akzeptanzkriterien |
| `docs/Tasks/` | Reste, Ideen, Bugs |

### 5.2 Vom Wunsch zum Code – der Ablauf

```
1. Feature aufschreiben      docs/features/medikamente.md   (du, in eigenen Worten)
2. Mit Agent zerlegen        → docs/increments/03-medikamente-erfassen.md
                               (Agent schlägt vor, du entscheidest)
3. Plan-Modus                Agent liest Docs + Code, zeigt Plan – noch kein Code
4. TDD-Zyklus (siehe 6)      Agent schreibt Test → Code → Test grün
5. Review                    Du liest den Diff und lässt dir Unklares erklären
6. Freigabe                  Erst dann Commit/PR. Nächstes Inkrement.
7. Docs nachziehen           Architektur-Doku aktualisieren, wenn sich etwas geändert hat
```

### 5.3 Vorlage für ein Inkrement

```markdown
# Inkrement 03: Medikament einem Hund zuordnen

## Ziel
Eine Pflegekraft kann einem Hund ein Medikament mit Dosis und Intervall zuweisen.

## Akzeptanzkriterien
- [ ] POST /api/tiere/{id}/medikationen legt Medikation an
- [ ] Dosis > 0, Startdatum Pflicht, Ende optional und >= Start
- [ ] Detailansicht des Hundes zeigt aktive Medikationen

## Lernziel (Laravel)
belongsTo/hasMany, FormRequest mit Datumsregeln, API Resource mit Relation

## Nicht Teil davon
Gaben protokollieren (→ Inkrement 04)
```

### 5.4 Wie ich mit dem Agenten rede (Lern-Modus)

- **"Erkläre bevor du schreibst"**: Agent soll das Laravel-Konzept kurz erklären, dann umsetzen.
- **Abwechselnd tippen**: Bei neuen Konzepten schreibst *du* den Code, der Agent reviewt. Bei Wiederholung schreibt der Agent.
- **Kleine Schritte**: Ein Prompt = ein Test bzw. ein Schritt, nicht "baue das Medikamenten-Modul".
- **Nachfragen**: "Warum FormRequest statt Validierung im Controller?" – das ist der eigentliche Lerngewinn.

---

## 6. TDD-Workflow

```
┌─ 1. Leerer Test-Scaffold (Test existiert, ist grün/markiert)  → Commit "test: scaffold"
│  2. Test mit echter Erwartung füllen                            → rot
│  3. Minimal implementieren                                       → grün
│  4. Refactoring (Clean Code, DRY), Tests bleiben grün
│  5. Nur die betroffenen Tests laufen lassen, dann die ganze Suite
└─ 6. Nächster Test … bis Inkrement fertig → auf Freigabe warten
```

Testarten:

- **Feature-Tests (Pest)**: HTTP-Aufruf gegen die API – der Haupttest für jedes Inkrement
- **Unit-Tests**: Value Objects und Actions (z. B. Chip-Nummer-Validierung)
- **Frontend**: Komponenten-Tests (Vitest + Testing Library), später ein E2E-Pfad (Playwright)

Geplante Befehle (nach dem Scaffolding in CLAUDE.md eintragen):

```
backend:   php artisan test                       # alle
           php artisan test --filter=TierAufnahme # einzeln
frontend:  npm test / npm run lint
```

---

## 7. Lernpfad – Inkremente

| # | Inkrement | Laravel lernt man dabei |
|---|---|---|
| 0 | Setup: PHP, Composer, Laravel, Next.js, Git, Repo-Struktur | Composer, `artisan`, `.env`, Projektaufbau |
| 1 | Erster grüner Test: `GET /api/health` | Routing, Controller, Pest |
| 2 | Startseite + Navigation (Frontend) | Next.js App Router, Design-Tokens, Vitest |
| 3 | Hund anlegen & auflisten | Migration, Model, Factory, FormRequest, Resource |
| 4 | Hund-Detail, bearbeiten, löschen (Soft Delete) | Route Model Binding, `SoftDeletes` |
| 5 | Chip-Nummer erfassen + prüfen | Value Object, Custom Validation Rule, 1:1-Relation |
| 6 | Neuzugang / Aufnahme-Prozess | Action-Klasse, DB-Transaktion, Enum für Status |
| 7 | Medikamente-Stammdaten | Seeder, CRUD wiederholen (DRY prüfen!) |
| 8 | Medikation einem Hund zuordnen | `hasMany`/`belongsTo`, Eager Loading |
| 9 | Gaben protokollieren + "heute fällig" | Query Scopes, Datumslogik im Backend |
| 10 | Login für Mitarbeitende | Sanctum SPA-Auth, Middleware, CORS |
| 11 | Rollen (Leitung / Pflege) | Policies, Gates |
| 12 | Suche & Filter (Name, Chip, Status) | Query-Builder, Pagination |
| 13 | Next.js-Oberfläche pro Inkrement nachziehen | API-Client, Design-System |

Ab Inkrement 3 wird jedes Backend-Inkrement direkt mit der passenden Next.js-Seite abgeschlossen, damit man immer etwas sieht.

---

## 8. Vorschlag für die neue CLAUDE.md

Wird beim Scaffolding (Inkrement 0) übernommen – bis dahin nur Vorschlag:

```markdown
# CLAUDE.md

## Projekt
Tierheimverwaltung – Lernprojekt (Laravel-Bootcamp). Nutzer lernt Laravel:
erkläre neue Konzepte kurz, bevor du Code schreibst.

## Struktur
- backend/  Laravel REST-API (gesamte Logik)
- frontend/ Next.js (nur Darstellung)
- docs/     Agent-Docs: vor jeder Aufgabe docs/architektur/ und das
            aktuelle Inkrement in docs/increments/ lesen

## Befehle
(nach Scaffolding eintragen)

## Regeln
1. Kein Push auf main, außer explizit angefordert
2. TDD: leerer grüner Test-Scaffold committen → Test füllen → implementieren
   bis grün → betroffene Tests laufen lassen → nächster Schritt
3. Nach jedem Inkrement auf Freigabe warten
4. Logik nur im Backend
5. Clean Architecture: Controller dünn, Logik in Actions, Validierung in FormRequests
6. DRY + Wiederverwendung: vor neuem Code prüfen, ob es eine ähnliche
   Komponente gibt, ob sie generalisiert oder in shared/ verschoben werden sollte
7. Design-Entscheidungen nach docs/Design.md
```

---

## 9. Nächste Schritte

1. Dieses Konzept durchsehen und anpassen
2. `docs/Design.md` und `docs/architektur/` anlegen (noch nicht vorhanden)
3. Erstes Feature in `docs/features/` in eigenen Worten beschreiben (z. B. "Hund aufnehmen")
4. Inkrement 0 starten: Umgebung installieren, Git-Repo initialisieren, Projekte scaffolden

## Offene Entscheidungen

- Datenbank: SQLite für den Start (einfach) oder gleich PostgreSQL/MySQL?
- Lokale Umgebung: Laravel Herd (Windows, einfach) oder Docker/Sail?
- Ein Repo (Monorepo) oder drei getrennte Repos? → Vorschlag: ein Repo
