# Frontend – Next.js

Reine **Darstellungsschicht** der Tierheimverwaltung – alle Regeln liegen im Laravel-Backend.
Überblick, Architektur und Schnellstart: siehe [README im Hauptverzeichnis](../README.md).

## Aufbau

```
src/
├── app/
│   ├── (sections)/    Bereiche für das Personal: Tier, Box, Mensch
│   └── (matching)/    Tierart-Auswahl, Tierslider, Match-Screen
├── components/        UI-Bausteine (ui/, slider/, matching/, animals/, icons/)
└── lib/api/           Typisierter API-Client (serverseitig, Bearer-Token)
```

API-Tokens bleiben auf dem Server (`API_TOKEN`, `ADOPTER_API_TOKEN` in `.env.local`, ohne `NEXT_PUBLIC_`).

## Befehle

```bash
npm run dev      # http://localhost:3000
npm test         # Vitest
npm run lint
npm run build
```
