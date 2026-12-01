# Inkrement 00: Setup

## Ziel
Lauffähiges Monorepo mit Laravel-Backend (Pest, PostgreSQL via Docker) und Next.js-Frontend.

## Akzeptanzkriterien
- [x] Git-Repo initialisiert, Arbeit auf Branch `inkrement-00-setup`
- [x] `docker-compose.yml`: PostgreSQL 17 mit DBs `tierheim` (Dev) und `tierheim_test` (Tests), Port 5433
- [x] `backend/`: Laravel 12, PostgreSQL, Pest installiert, `php artisan test` grün, `pint --test` grün
- [x] `frontend/`: Next.js 16 (App Router, TypeScript, Tailwind 4), `npm run lint` und `npm run build` laufen
- [x] CLAUDE.md enthält die echten Befehle

## Entscheidungen
- Stack: Laravel + Next.js (kein nest.js)
- DB: PostgreSQL via Docker; Tests gegen eigene DB `tierheim_test`
- Port 5433 statt 5432, weil lokal ein Windows-Dienst `postgresql-x64-18` auf 5432 läuft
- Styling: Tailwind; Design-System wird aus den drei `docs/design/*/DESIGN.md` zu `docs/Design.md` zusammengeführt (eigenes Inkrement)

## Lernziel (Laravel)
Composer, `artisan`, `.env`, Projektaufbau, `phpunit.xml` überschreibt `.env` für Tests

## Nicht Teil davon
`GET /api/health` (→ Inkrement 01), Sanctum/Auth (→ Inkrement 10),
Frontend-Tests mit Vitest (→ mit dem ersten Frontend-Inkrement)
