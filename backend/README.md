# Backend – Laravel-REST-API

Enthält die **gesamte Geschäftslogik** der Tierheimverwaltung. Überblick, Architektur und Schnellstart: siehe [README im Hauptverzeichnis](../README.md).

## Aufbau

```
app/
├── Domain/        Geschäftsregeln: Models, Enums, Value Objects, Domain-Exceptions
├── Application/   Use Cases – Actions (schreiben) und Queries (lesen)
├── Http/          Dünne Controller, FormRequests (Validierung), API Resources (JSON)
├── Console/       Artisan-Befehle (staff:token, adopter:token, matches:confirm)
├── Mail/, Notifications/, Policies/
tests/
├── Feature/       API-Tests je Fachbereich (gegen die Datenbank tierheim_test)
└── Unit/          Tests für Domain-Regeln
```

Datenfluss: `Route → FormRequest → Controller → Action/Query → Domain/Model → DB`, Antwort als API Resource.

## Befehle

```bash
php artisan migrate --seed     # Schema + Demo-Daten
php artisan serve              # http://localhost:8000
php artisan queue:work         # Mails (lokal im Log)
php artisan test               # alle Tests
./vendor/bin/pint              # Code-Style
php artisan route:list --path=api
```
