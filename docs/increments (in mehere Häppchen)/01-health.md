# Inkrement 01: Erster grüner Test – `GET /api/health`

## Ziel
Ein Health-Endpoint zeigt, dass die API läuft und die Datenbank erreichbar ist.
Dient später dem Frontend und Docker als Lebenszeichen.

## Akzeptanzkriterien
- [x] `GET /api/health` antwortet mit `200` und JSON `{ "status": "ok", "database": "ok" }`
- [x] Ist die Datenbank nicht erreichbar: `503` und `{ "status": "degraded", "database": "unavailable" }`
- [x] Logik (DB-Prüfung) liegt in einer Action, der Controller ist dünn
- [x] Feature-Tests (Pest) für beide Fälle grün, `pint --test` grün

## Lernziel (Laravel)
API-Routing (`routes/api.php`, Präfix `/api`), Invokable Controller, Action-Klasse,
Service Container (Dependency Injection), Pest Feature-Tests, `$this->getJson()`

## Nicht Teil davon
Sanctum/Auth (→ Inkrement 10), Frontend-Anzeige des Status
