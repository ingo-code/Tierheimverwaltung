---
name: "Tierheim & Gehege"
description: "Ruhiges, taktiles Designsystem für Tier- und Gehegeübersichten mit klaren Ampel-Statussignalen und fokussierter Karteninteraktion."
---

## Overview

**Tierheim & Gehege** richtet sich an Tierpflegerinnen, Tierärzte und Besuchende, die den Zustand und die Zuordnung von Tieren auf einen Blick erfassen möchten. Die Gestaltung verbindet **Minimalismus** mit einer **taktilen Kartenmetapher**: Viel ruhiger Weißraum und warme Naturtöne lenken den Fokus vollständig auf das Tierfoto und die wichtigsten Stammdaten, während Statussignale eindeutig und verwechslungsfrei bleiben.

## Colors

Die Farbpalette basiert auf einem ruhigen Waldgrün als Primärfarbe, kombiniert mit warmen, leicht getönten Steinoberflächen (`#F9FAF7`) für entspanntes Lesen bei Tageslicht. Für den Gesundheitsstatus kommen eindeutige Ampelfarben zum Einsatz, die unabhängig vom Light- oder Dark-Mode konstant bleiben und stets mit Text kombiniert werden.

- **Primary:** Vermittelt Ruhe, Naturverbundenheit und Verlässlichkeit für aktive Steuerelemente.
- **Surface & Neutral:** Warme, papiernahe Grautöne halten Karten und Fotos im Vordergrund.
- **Ampel-Status (`status-healthy`, `status-ailment`):** Grün signalisiert einen gesunden Zustand; Rot kennzeichnet akute oder behandlungsbedürftige Leiden.

```yaml
colors:
  status-healthy: "#22C55E"
  status-healthy-container: "#ECFDF5"
  on-status-healthy-container: "#14532D"
  status-ailment: "#EF4444"
  status-ailment-container: "#FEF2F2"
  on-status-ailment-container: "#7F1D1D"
  light:
    primary: "#104337"
    on-primary: "#FFFFFF"
    primary-container: "#2B5B4E"
    on-primary-container: "#9FD1C0"
    secondary: "#50625C"
    on-secondary: "#FFFFFF"
    secondary-container: "#D0E4DC"
    on-secondary-container: "#546760"
    tertiary: "#5B3028"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#76463D"
    on-tertiary-container: "#F8B7AB"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#F9FAF7"
    on-background: "#191C1B"
    surface: "#F9FAF7"
    surface-dim: "#D9DAD8"
    surface-bright: "#F9FAF7"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4F1"
    surface-container: "#EDEEEC"
    surface-container-high: "#E7E8E6"
    surface-container-highest: "#E2E3E0"
    on-surface: "#191C1B"
    surface-variant: "#DCE4E0"
    on-surface-variant: "#404945"
    outline: "#707975"
    outline-variant: "#C0C8C4"
    inverse-surface: "#2E3130"
    inverse-on-surface: "#F0F1EE"
    inverse-primary: "#9FD1C0"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#9FD1C0"
    on-primary: "#00382C"
    primary-container: "#2B5B4E"
    on-primary-container: "#9FD1C0"
    secondary: "#B7CBC3"
    on-secondary: "#22342E"
    secondary-container: "#3B4D47"
    on-secondary-container: "#A9BDB5"
    tertiary: "#F8B7AB"
    on-tertiary: "#4D251D"
    tertiary-container: "#76463D"
    on-tertiary-container: "#F8B7AB"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#111413"
    on-background: "#E2E3E0"
    surface: "#111413"
    surface-dim: "#111413"
    surface-bright: "#373A38"
    surface-container-lowest: "#0C0F0E"
    surface-container-low: "#191C1B"
    surface-container: "#1E201F"
    surface-container-high: "#282B29"
    surface-container-highest: "#333534"
    on-surface: "#E2E3E0"
    surface-variant: "#404945"
    on-surface-variant: "#C0C8C4"
    outline: "#8A938E"
    outline-variant: "#404945"
    inverse-surface: "#E2E3E0"
    inverse-on-surface: "#2E3130"
    inverse-primary: "#37675A"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

Die Typografie verwendet durchgehend **Plus Jakarta Sans** (Quelle: `code.html`, Entscheidung F16 in `docs/architektur/Tierslider/ARCHITEKTUR.md`): Gewicht 700 für Tiernamen, 600 für Werte und Statustexte, 500 für Labels.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 30px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.3px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Das Layout nutzt auf Desktop-Ansichten ein zentriertes Raster (max. 1200px) und auf mobilen Geräten ein fließendes Grid mit festen Seitenrändern. Alle Abstände folgen einer strengen **4px/8px-Skala**, sodass Karteninnenräume, Metadatenzeilen und äußere Ränder harmonisch aufeinander aufbauen. Interaktive Kartenstapel sitzen mittig im Sichtfeld, während Navigationspfeile am linken und rechten Rand ausreichend Sicherheitsabstand halten.

**Mobil:** Die Navigationspfeile bleiben mittig links und rechts neben der Karte, sind aber **40px** groß (Desktop 48px) und halten **8px** Abstand zur Karte. Die Karte schrumpft entsprechend in der Breite (Seitenverhältnis 360:500 bleibt) und wird nie von den Pfeilen überdeckt.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchie entsteht durch eine Kombination aus **tonaler Schichtung** (`surface-container-lowest` für aktive Karten auf `surface-container-low`) und **weichen, weit gestreuten Ambient-Schatten**. Karten im Stapel werden durch dezente Skalierung und vertikale Versetzung abgestuft, um physische Tiefe ohne visuelle Unruhe zu erzeugen. Feine Konturen (`outline-variant` mit geringer Deckkraft) sichern scharfe Kanten vor hellen Hintergründen.

## Shapes

Großzügige Rundungen prägen die freundliche, zugängliche Formensprache: Große Karten erhalten einen 24px-Radius, Statusboxen 14px und interaktive Navigationsbuttons sowie Ampel-Indikatoren sind voll abgerundet (`9999px`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 14px
  md: 16px
  lg: 20px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Bewegungen fühlen sich physisch und unmittelbar an. Kleine Zustandswechsel an Buttons reagieren innerhalb von 120ms, während gewischte oder per Pfeil gewechselte Karten mit einer weichen Verzögerungskurve aus dem Blickfeld gleiten und die nächste Karte ruhig nachrückt. Dekorative Endlosanimationen werden vermieden; `prefers-reduced-motion` wird respektiert.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  card-swipe:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  card-snap:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tonalität:** Sachlich, freundlich und präzise. Keine Verniedlichungen bei medizinischen Angaben, keine technischen Abkürzungen ohne Kontext.
- **Groß-/Kleinschreibung:** Reguläre deutsche Rechtschreibung (Substantive groß, Satzanfang groß).
- **Terminologie:** Einheitliche Begriffe wie *Gehege*, *Rasse*, *Gesund* und konkrete Benennung des *Leidens* (z. B. *Chronischer Katzenschnupfen*, *Zahnfehlstellung (Kontrolle)*).
- **Aktionslabels:** Klare, ergebnisorientierte Beschriftungen für Screenreader und Buttons (z. B. *Vorheriges Tier*, *Nächstes Tier*).
- **Leer- und Fehlerzustände:** Kurze, hilfreiche Hinweise mit direkter Handlungsoption (z. B. *Keine weiteren Tiere in diesem Gehege* oder *Tierdaten konnten nicht geladen werden – erneut versuchen*).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
