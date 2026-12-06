# Inkrement TS-F3: Alle Screens für das Handy

## Ziel
Tierart-Auswahl, Slider (intern + öffentlich) und Match-Screen funktionieren auf dem Handy so gut wie am Desktop,
mit Swipe-Gesten.

## Entscheidungen
- F15/F25: Pfeile bleiben mittig links/rechts neben der Karte, **40 px**, **8 px** Abstand; die Karte schrumpft
  (Seitenverhältnis 360:500), wird nie überdeckt
- Tierart-Auswahl: Buttons untereinander, Bildhöhe 180 px (siehe DESIGN.md)
- Match-Screen ist von Haus aus eine Handy-Spalte (`max-w-md`)

## Akzeptanzkriterien
- [x] Slider: Kartenbreite `min(360px, 100vw − 2·(40px + 8px + 24px))`, Höhe proportional
  (umgesetzt als Container Query `min(360px, 100cqw − 96px)` auf der Bühne; gemessen 176×244 @320, 231×321 @375, 360×500 Desktop)
- [x] Touch-Swipe mit Touch-Pointer-Events im Browser geprüft (`touch-action: none` nur auf der Top-Karte); echtes Gerät steht noch aus
- [x] Kein horizontales Scrollen bei 320 px Breite (alle drei Screens)
- [x] Tastatur- und Screenreader-Reihenfolge stimmt (Pfeile, Karte, Buttons) – Test in CardDeck.test.tsx
- [x] `prefers-reduced-motion` auf allen Screens geprüft (Komponententests + `motion-reduce:`-Klassen; Layout-Änderung betrifft keine Animation)
- [x] Visueller Abgleich mit den HTML-Vorlagen in Handy-Breite (375 px)
- [x] `npm test` / `lint` / `build` grün

## Lernziel (Next.js / CSS)
Responsive Layouts mit Tailwind 4, Touch/Pointer-Events, Barrierefreiheit

## Nicht Teil davon
Native App, Offline-Modus
