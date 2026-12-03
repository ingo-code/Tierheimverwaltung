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
- [ ] Slider: Kartenbreite `min(360px, 100vw − 2·(40px + 8px + 24px))`, Höhe proportional
- [ ] Touch-Swipe auf echten Geräten bzw. in DevTools-Emulation geprüft (`touch-action: none` auf der Top-Karte)
- [ ] Kein horizontales Scrollen bei 320 px Breite (alle drei Screens)
- [ ] Tastatur- und Screenreader-Reihenfolge stimmt (Pfeile, Karte, Buttons)
- [ ] `prefers-reduced-motion` auf allen Screens geprüft
- [ ] Visueller Abgleich mit den HTML-Vorlagen in Handy-Breite (375 px)
- [ ] `npm test` / `lint` / `build` grün

## Lernziel (Next.js / CSS)
Responsive Layouts mit Tailwind 4, Touch/Pointer-Events, Barrierefreiheit

## Nicht Teil davon
Native App, Offline-Modus
