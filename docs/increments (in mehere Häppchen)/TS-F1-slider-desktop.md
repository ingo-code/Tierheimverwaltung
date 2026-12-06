# Inkrement TS-F1: Slider Desktop (intern + öffentlich)

## Ziel
Der Kartenstapel aus `docs/design/Tierslider/code.html` exakt nachgebaut, mit Daten aus der API:
`/animals` für das Personal (blättern), `/matching/[species]` für Interessent:innen (Like/Pass).

## Entscheidungen
- Design: `docs/design/Tierslider/code.html` gilt exakt; F16/F31: Plus Jakarta Sans für dieses Route-Segment
- **Eine** `CardDeck`-Komponente für beide Sichten. Unterschied nur über Props (`mode: "browse" | "match"`) und die Daten.
  Ob eine Gehege-Zeile erscheint, entscheidet das JSON (DRY, keine Logik im Frontend)
- Intern: Pfeile = vor/zurück. Öffentlich (F21): ← „Passt nicht“, → „Interessiert“ (`aria-label`), Swipe sendet `POST /swipes`
- F12: Nachladen über `next_cursor`, wenn noch 3 Karten übrig sind; danach Leerzustand („Keine weiteren Tiere“)
- F14: Tippen auf die Karte macht nichts. F17: eigener Hook `useSwipe`, keine Bibliothek
- `/animals` ersetzt die schlichte Liste aus Inkr. 03

## Akzeptanzkriterien
- [x] API-Client `src/lib/api/animalCards.ts`, `src/lib/api/matching.ts` + TS-Typen `AnimalCard`, `PublicAnimalCard`
- [x] Hook `useSwipe` (Pointer Events, Schwelle 95 px, Rotation wie in `code.html`) + Vitest
- [x] `AnimalCard` (reine Anzeige), `HealthBox` (status → Farbe), `CardDeck` (Stapel top/next/back, Pfeile, Tastatur ← →)
- [x] Animationen nach DESIGN.md (`card-swipe` 320 ms, `card-snap` 280 ms), `prefers-reduced-motion` respektiert
- [x] Server Action für den Swipe; `409`/`410` → Karte still überspringen; Fehler → „Tierdaten konnten nicht geladen werden – erneut versuchen“
- [x] Foto-Platzhalter `#E7E5E4`, wenn `photo_url` null ist
- [x] Komponenten-Tests: Gehege-Zeile nur bei vorhandenem `enclosure`; Pfeil rechts im Match-Modus löst `like` aus
- [x] Visueller Abgleich mit `code.html` (Desktop)
- [x] `npm test` / `lint` / `build` grün

## Lernziel (Next.js)
Client vs. Server Components, Server Actions, eigener Hook, Pointer Events, testbare Animationen

## Nicht Teil davon
Tierart-Auswahl, Match-Screen (→ F2), Handy-Layout (→ F3), Login-Oberflächen (Design fehlt)
