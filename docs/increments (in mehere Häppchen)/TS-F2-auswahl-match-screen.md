# Inkrement TS-F2: Tierart-Auswahl + Match-Screen

## Ziel
Interessent:innen starten auf `/matching` mit der Auswahl Hunde/Katzen. Gibt es einen frisch bestätigten Match,
erscheint vorher der Match-Screen.

## Entscheidungen
- Designs gelten exakt: `docs/design/Tierart-Auswahl/tierart_auswahl.html` (freigegeben), `docs/design/Match/es_ist_ein_match.html`
- F26: zwei große Bild-Buttons, Anzahl aus `GET /api/matching/species`; Wahl nur in der URL (`/matching/dog|cat`)
- F27: Match-Screen bei ungesehenem, bestätigtem Match; Schließen und „Weiter entdecken“ → `seen`
- F29: Match-Screen zeigt „{Name} · Gehege {Code}“
- F30: „Nachricht senden“ öffnet ein Formular → `POST …/message` (Erfolgsmeldung nach Voice-Vorgaben)
- F31: Match-Screen-Layout mit Instrument Sans + Alata + Material Symbols, getrennt vom Slider-Layout
- Titelbilder Hund/Katze als statische Assets in `public/` (bis dahin Platzhalter)

## Akzeptanzkriterien
- [x] `/matching`: lädt unseen Matches → falls vorhanden, Match-Screen zuerst, sonst Auswahl
- [x] `SpeciesChoice`-Komponente (ganze Karte = Link, Anzahl bzw. „Gerade keine neuen Tiere“) + Test
- [x] Match-Screen: Sterne, Überschrift, zwei Porträts (Person = signierte URL, Tier), Stern-Verbinder, Tier-Info mit Badge, zwei Buttons
- [x] Mehrere ungesehene Matches → nacheinander anzeigen
- [x] Nachrichten-Formular: Pflichtfeld, max. 2000, Fehler aus Laravel anzeigen
- [x] Route-Segment-Layouts mit eigenen `next/font`-Schriften (F31)
- [x] Komponenten-Tests + visueller Abgleich mit beiden HTML-Vorlagen (Desktop)
- [x] `npm test` / `lint` / `build` grün

## Lernziel (Next.js)
Verschachtelte Layouts, `next/font` pro Segment, dynamische Routen `[species]`, Formulare mit Server Actions

## Nicht Teil davon
Handy-Feinschliff (→ F3), Login/Registrierung (Design fehlt)
