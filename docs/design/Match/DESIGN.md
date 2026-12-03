---
name: "Es ist ein Match"
description: "Vollflächiger Feier-Screen, der Interessent:innen einen vom Personal bestätigten Match zeigt."
source: "es_ist_ein_match.html (verbindliche Vorlage, diese Datei ist daraus abgeleitet)"
---

## Overview

Ein ruhiger, vollflächiger Screen in Waldgrün. Er erscheint, wenn das Personal einen Like bestätigt hat (Architektur F23/F27).
Im Zentrum stehen zwei überlappende runde Porträts (Person + Tier), verbunden durch einen Stern.
Bei Abweichungen gilt immer die HTML.

## Layout (von oben nach unten)

| Bereich | Inhalt | Klassen/Tokens aus der HTML |
|---|---|---|
| Seite | Hintergrund `light-primary` (#104337), Text `light-on-primary` (#FFFFFF), Spalte `max-w-md` zentriert, `px-gutter-lg py-gutter-xl`, volle Bildschirmhöhe | `min-h-screen flex flex-col justify-between` |
| Header | Schließen-Button rechts, 40 px rund, `light-primary-container`, Icon `close` 20 px | `aria-label="Match-Ansicht schließen"` |
| Sterne | 3 gefüllte Sterne: außen 20 px `on-primary-container`, Mitte 36 px weiß | Material Symbols `star`, FILL 1 |
| Überschrift | „Es ist ein Match!“ | `display-lg-mobile` (30/36, 700) |
| Unterzeile | „Du und {Tiername} habt euch gefunden.“ | `body-md`, `on-primary-container` (#9FD1C0) |
| Porträts | 2 × 128 px Kreis, 4 px weißer Rand, `shadow-xl`, überlappen je 16 px; links Person, rechts Tier | `w-32 h-32 rounded-full p-1` |
| Stern-Verbinder | 48 px weißer Kreis, 4 px Rand `light-primary`, Stern 24 px `light-primary`, liegt über beiden Porträts | `z-30` |
| Tier-Info | Fläche `primary-container`, `rounded-xl`, `max-w-xs`: „{Name} · Gehege {Code}“ (`title-md`), Rasse (`label-sm`), Status-Badge | |
| Status-Badge | grün: `status-healthy-container` + Punkt 10 px `status-healthy` + „Gesund“ | `role="status"` |
| Aktionen | 1. „Nachricht senden“: weiß, Icon `chat_bubble`, `shadow-md` · 2. „Weiter entdecken“: Kontur `on-primary/40` | beide `rounded-full`, volle Breite, `py-gutter-md` |

## Typografie

Laut HTML: **Instrument Sans** (Überschrift, Tier-Info) und **Alata** (Text, Labels, Buttons).
⚠ Das weicht vom Tierslider ab (Plus Jakarta Sans, F16), siehe Architektur F31.

## Farben, Abstände, Radien, Motion

Identisch zu `docs/design/Tierslider/DESIGN.md` (gleiche Token-Namen). Buttons: `state-change` 120 ms, `active:scale-95`.
Der Screen erscheint mit `surface-enter` (240 ms) und schließt mit `surface-exit` (160 ms). `prefers-reduced-motion` wird respektiert.

## Icons

Material Symbols Outlined: `close`, `star` (gefüllt), `chat_bubble`.

## Verhalten

- **Schließen** und **Weiter entdecken**: Match gilt als gesehen, zurück zum Slider.
- **Nachricht senden**: siehe Architektur F30.
- Desktop: dieselbe Spalte (`max-w-md`), zentriert auf grünem Vollhintergrund.
