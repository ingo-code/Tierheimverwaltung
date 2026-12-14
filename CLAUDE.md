# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

Tierheimverwaltung (animal shelter management) – Full-Stack-Webanwendung mit Tier-Matching (Laravel-API + Next.js).
Vor jeder Aufgabe `docs/KONZEPT.md` und das aktuelle Inkrement in `docs/increments (in mehere Häppchen)/` lesen.

## Struktur

- `backend/`  Laravel 12 REST-API (PHP 8.2, Pest) – gesamte Logik
- `frontend/` Next.js 16 (App Router, TypeScript, Tailwind 4) – nur Darstellung
- `docker-compose.yml` PostgreSQL 17 (DBs `tierheim` + `tierheim_test`)
- `docker-compose.demo.yml` + `docker/demo/` komplette Demo in einem Container (Wegwerfdaten)
- `docs/` Konzept, Features, Inkremente, Design, `Global/` (übergreifende Aufgaben), `Tasks/` (Kleinigkeiten)

## Befehle

```
# Komplette Demo ansehen (nur Docker nötig) → http://localhost:3000
docker compose -f docker-compose.demo.yml up --build

# Datenbank (Docker Desktop muss laufen)
docker compose up -d                       # Postgres starten
docker compose down                        # stoppen

# Backend (in backend/)
php artisan migrate                        # Migrationen gegen Dev-DB
php artisan serve                          # API auf http://localhost:8000
php artisan queue:work                     # Queue-Worker (Mails, TS-M4) – lokal landen Mails im Log
php artisan test                           # alle Tests (gegen tierheim_test)
php artisan test --filter=NameDesTests     # einzelner Test
./vendor/bin/pint                          # Code-Style (Lint)

# Frontend (in frontend/)
npm run dev                                # http://localhost:3000
npm test                                   # alle Tests (Vitest)
npx vitest run src/components/ui/TopNav    # einzelne Testdatei
npm run lint
npm run build
```

## vision
Vision: Every animal has a living, seamless digital identity—from the very first moment of intake to well beyond adoption—embedded within a proactive space and occupancy management system that actively prevents stress for animals and chaos for staff. Replacing scattered paperwork and unclear responsibilities with a central, real-time knowledge base, the platform provides full visibility into capacities, group dynamics, and safety and hygiene protocols, protecting against misallocations while empowering the team with the transparency and flexibility needed to make well-founded, traceable decisions for every individual case.
## Architektur

Backend: Laravel (REST-API, gesamte Logik). Frontend: Next.js (nur Darstellung). Datenbank: PostgreSQL.

Datenfluss: Next.js → HTTP/JSON → Route → FormRequest (Validierung) → Controller (dünn)
→ Action (Use Case) → Model → DB, Antwort als API Resource.
Tests laufen gegen die separate DB `tierheim_test` (siehe `backend/phpunit.xml`).

Jedes Teil hat eine Aufgabe. Ein Baustein kümmert sich um genau eine Sache und nicht um alles gleichzeitig.
Was zusammengehört, kommt zusammen. Alles zu einem Thema (z. B. "Rechnung") liegt an einem Ort.
Teile wissen wenig voneinander. Sie reden nur über feste Schnittstellen, so wie Steckdose und Stecker.
Der Kern ist unabhängig. Die eigentlichen Geschäftsregeln hängen nicht von Datenbank, Framework oder Oberfläche ab.
Abhängigkeiten gehen in eine Richtung. Das, was sich oft ändert, hängt vom Stabilen ab, nicht umgekehrt.
Keine Kreise. Wenn A von B abhängt, darf B nicht auch von A abhängen.
Die Struktur spiegelt das Geschäft. Man erkennt am Aufbau, was die Software fachlich tut.
So einfach wie möglich. Man baut nur das, was wirklich gebraucht wird, und nicht das, was gerade modern ist.
Änderungen bleiben klein. Eine neue Anforderung soll nur wenige Stellen betreffen.

## Entwicklungsregeln  

1. Do not Push on Main Brances außer ekplizit angefordert
2. Test Driven 
2.1. Write green Test scaffold
2.2 Implement Task and Update Test (Sollte grün sein)
2.3 Run the change Test
2.4 continue mit 2.1
2.5 Nach fertigestellung des Inkrements auf Freigabe warten

3. Logik wird nur im Backend implemetiert

4. Dry Principle (dont repeat yours selve)
5. Wiederverwendbarkeits erwartung
5.1 Bevor wir neuen Code Schreiben prüfe: 
- existiert bereits eine ähnliche Komponente
- kann diese Generalisiert werden
- sollte verschoben werden in eine schared / slib modul ?

6. Clean Code Pricipes

Halte bitte ein festes Design System ein.
Für Design entscheidungen gibt es für jede Seite eine eigen Design.md und image das Image ist die Basis des Design muss exakt so gestaltet werden. 

7. Wo Aufgaben abgelegt werden (gilt für alle zukünftigen Features)
- `docs/Global/`: alles, was feature-übergreifend für Verwaltung und Organisation gebraucht wird
  (z. B. Login, gemeinsame Oberflächen, Repo-Einstellungen). Eine Datei pro Aufgabe mit Herkunft, Betrifft, Checkliste – siehe `docs/Global/README.md`.
- `docs/Tasks (kleinigkeiten die den ganzen Tag übrig bleiben)/`: nur Kleinigkeiten, die im Alltag anfallen.
- Entsteht beim Umsetzen eines Features ein übergreifender Punkt → in `docs/Global/` ablegen, nicht im Feature-Inkrement.
