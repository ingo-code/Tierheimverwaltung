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

API-Tokens bleiben auf dem Server: Sie liegen in httpOnly-Cookies (Personal nach der Anmeldung, Gäste nach Angabe ihrer Kontaktdaten).

## Befehle

```bash
npm run dev      # http://localhost:3000
npm test         # Vitest
npm run lint
npm run build
```
