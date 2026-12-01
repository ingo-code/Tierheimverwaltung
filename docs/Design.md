# Design-System – Tierheim Waldblick

Ein gemeinsames System für die ganze App. **Basis:** `design/startpage/DESIGN.md`
(Warm Organic). Einzelne Seiten dürfen die unten genannten **Akzente** nutzen, aber keine
eigenen Schriften, Radien oder Grundfarben einführen.

Quellen: `design/startpage/` (Basis), `design/Tierslider/` (Wasser/Futter-Akzente),
`design/Gehäge/` (Status-Pills, Tabellenziffern).

## Farben (Tailwind-Tokens in `frontend/src/app/globals.css`)

| Token | Wert | Verwendung |
|---|---|---|
| `canvas` | `#FBF9F4` | Seitenhintergrund (warmes Elfenbein) |
| `surface` | `#FFFFFF` | Karten, erhöhte Flächen |
| `forest` | `#1B3B2B` | Primär: Buttons, Navigation aktiv, Überschriften-Akzente |
| `forest-deep` | `#032517` | Hover von Primär |
| `terracotta` | `#C96D48` | Sekundär: Fokus, Hervorhebungen, warme CTAs |
| `ochre` | `#E3A857` | Sparsam: kleine Status-/Freude-Momente |
| `ink` | `#1C1F1D` | Fließtext (kein reines Schwarz) |
| `ink-muted` | `#424843` | Sekundärtext |
| `line` | `rgba(27,59,43,0.08)` | Feine Trennlinien/Rahmen |
| `arc-mid` | `#8A9BA5` | Nur Mittelton im Bogenverlauf der Startseite (terracotta → arc-mid → forest) |

### Seiten-Akzente
| Token | Wert | Nur für |
|---|---|---|
| `water` | `#0284C7` (Tint `#F0F9FF`) | Box: Wasserstand |
| `food` | `#F97316` (Tint `#FFF7ED`) | Box: Futterstand |
| `status-ok` | `#2F7D4F` (Tint `#E8EFEA`) | Gesundheit grün / Box frei |
| `status-warn` | `#C98A0B` (Tint `#FCF2E9`) | Gesundheit gelb (mit Krankheitsangabe) |
| `status-alert` | `#99231F` (Tint `#FBEAEA`) | Quarantäne / dringend |

Status nie nur über Farbe: immer Text oder Icon dazu.

## Typografie
- **Newsreader** (Serif): `display` 48/54 (mobil 38/44), `headline-lg` 36/42, `headline-md` 26/32.
  Einzelne Schlüsselwörter dürfen kursiv sein.
- **Plus Jakarta Sans**: alle UI-Texte. `title-md` 17/24 600, `body-lg` 18/28, `body-md` 15/24,
  `label-md` 13/18 600, `label-sm` 11/14 700 uppercase +0.06em.
- Zahlen (Chip-Nr., IDs, Prozente, Box-Nummern): `tabular-nums`.
  Keine weiteren Schriften (Inter/JetBrains Mono aus den Teil-Designs entfallen).

## Formen
| Token | Wert | Verwendung |
|---|---|---|
| `rounded-sm` | 0.5rem | kleine Badges |
| `rounded` | 1rem | Inputs, Listenzeilen |
| `rounded-md` | 1.5rem | Karten |
| `rounded-lg` | 2rem | große Module, Drawer |
| `rounded-full` | 9999px | Buttons, Pills, Chips |
| Bogen | `9999px 9999px 1.5rem 1.5rem` | Hero-/Porträtbilder |

## Abstände & Layout
8-pt-Raster. Innenabstände 4–16px, Abschnitte 24–40px.
Mobil: Rand 20px, Gutter 16px. Desktop (≥1024px): max. 1200px, Rand 48px, Gutter 24px.

## Tiefe
- Karte: `0 8px 32px -4px rgba(27,59,43,.05), 0 2px 8px -2px rgba(27,59,43,.03)`
- Schwebend (runde Icon-Buttons): `0 6px 20px -6px rgba(27,59,43,.35)` → `shadow-float`
- Glas (Navigation, Overlays): `rgba(255,255,255,.76)`, `backdrop-filter: blur(16px) saturate(180%)`,
  Rahmen `1px solid rgba(255,255,255,.6)`

## Komponenten (in `frontend/src/components/ui/`)
- **Button / Pill-Link**: `rounded-full`, Padding `1rem 1.75rem`, min. 48px hoch.
  Primär: `forest` + weiß, Hover `forest-deep` + `scale(1.02)`.
  Ghost: Glas-Fläche, Rahmen `rgba(27,59,43,.12)`, Text `ink`.
- **Fokus**: sichtbarer Ring `2px terracotta`, Offset 2px – auf allen interaktiven Elementen.
- **Top-Navigation**: schmale Glas-Leiste, Logo/Name links (→ `/`), rechts Tier · Box · Mensch,
  aktiver Eintrag als `forest`-Pill. Auf dem Handy als Leiste am unteren Rand.
- **Status-Pill**: `rounded-full`, `label-md`, Tint-Hintergrund + kräftige Textfarbe + Punkt.
