---
name: "Tierart wählen"
description: "Einstieg ins Matching: Interessent:innen wählen per großem Bild-Button zwischen Hunden und Katzen."
source: "tierart_auswahl.html (verbindliche Vorlage). Status: freigegeben 2026-12-03."
---

## Overview

Der Screen kommt direkt vor dem Tierslider (Architektur F26). Er nutzt **dieselbe Formensprache wie `docs/design/Tierslider/code.html`**:
Steinhintergrund `#F4F4F1`, weiße Karten mit 24px-Radius und weichem Schatten, Foto oben, Text unten, Plus Jakarta Sans.
Dadurch wirkt der Übergang Auswahl → Slider wie ein einziger Fluss. Bei Abweichungen gilt die HTML.

## Layout

| Bereich | Handy (< 768px) | Desktop (≥ 768px) |
|---|---|---|
| Seite | zentriert, `padding 48px 24px`, Abstand 32px | identisch |
| Überschrift | „Wen möchtest du kennenlernen?“ 30px / 700 | 40px / 700 |
| Unterzeile | „Wähle eine Tierart. Du kannst sie jederzeit wechseln.“ 14px / 500, `#71717A` | identisch |
| Buttons | untereinander, max. 360px breit (= Kartenbreite des Sliders), Abstand 16px | nebeneinander, je 360px, Abstand 24px |
| Bildhöhe | 180px | 270px (= Bildhöhe der Slider-Karte) |

## Komponente `species-choice`

- Ganze Karte ist **ein Link** (`<a>`) auf `/matching/dog` bzw. `/matching/cat` und nicht nur ein Teil davon.
- Foto: `object-fit: cover`, Platzhalterfarbe `#E7E5E4`, `alt=""` (dekorativ, der Link hat ein `aria-label`).
- Text: Titel „Hunde“ / „Katzen“ 24px / 700. Darunter die Anzahl „{n} warten auf dich“ 14px / 500 `#71717A`.
- Rechts ein runder Pfeil-Button 40px (wie `.nav-arrow`, Mobil-Größe aus F25).
- Hover: `translateY(-3px) scale(1.01)` und ein stärkerer Schatten. Active: `scale(0.98)`. Fokus: 3px Kontur `#104337`.
- Dauer 180ms, `cubic-bezier(0.22, 1, 0.36, 1)`. Bei `prefers-reduced-motion` gibt es keine Bewegung.

## Inhalte & Zustände

- Die **Anzahl** kommt fertig aus dem Backend und zählt nur Tiere, die die Person noch nicht geswipt hat.
- **0 Tiere:** Die Karte bleibt sichtbar, der Text lautet „Gerade keine neuen Tiere“, und der Link führt zum Leerzustand des Sliders.
- **Bilder:** feste, vom Tierheim gewählte Titelbilder je Tierart (statische Assets im Frontend), keine zufälligen Tierfotos.
