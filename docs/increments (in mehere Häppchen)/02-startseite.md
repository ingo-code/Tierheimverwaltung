# Inkrement 02: Startseite + Navigation (Frontend)

## Ziel
Die Startseite „Tierheim Waldblick“ nach `docs/design/startpage/screen.png` führt zu den
(noch leeren) Bereichen Tier, Box und Mensch. Grundlage für alle weiteren Seiten.

## Entscheidungen
- 2026-11-29: Links Tier → `/animals`, Box → `/boxes`, Mensch → `/humans`; Unterseiten vorerst „Kommt bald“;
  keine Kennzahlen; kein Login
- **2026-12-01: Das Bild gilt exakt** (ersetzt „Bogen-Bild links + Pill-Buttons“):
  - Vollflächiges Hundefoto als Hintergrund (Platzhalter: Ausschnitt aus `screen.png`, später austauschbar)
  - Rechts ein halbrundes Glas-Panel (`rounded-l-full`), darin ein dünner Bogen (Verlauf terracotta → blau-grau → forest)
  - Drei runde Icon-Buttons auf dem Bogen, je mit Label-Pill (`label-sm`, uppercase):
    oben **Box** (`#`, terracotta), Mitte **Mensch** (Person, weiß), unten **Tier** (Pfote, forest)
  - Name „Tierheim Waldblick“ dezent (Newsreader, glas-hinterlegt) oben links
  - Handy (< 1024px): Panel wird zum Halbkreis am unteren Rand, Buttons nebeneinander auf dem Bogen
- Geteilt in **02a / 02b / 02c**, Freigabe-Stopp nach jedem Teil

## 02a Design-Fundament
- [x] T1 Vitest + Testing Library einrichten, Smoke-Test grün
- [x] T2 Design-Tokens aus `docs/Design.md` als Tailwind-4-Theme (`globals.css`), Schriften Newsreader + Plus Jakarta Sans (`next/font`)
- [x] T3 Navigation an **einer** Stelle: `src/lib/navigation.ts` (key, label, href, icon, Farbe) + Test
- [x] T4 Icons als kleine SVG-Komponenten (`Paw`, `Person`, `Grid`) in `src/components/icons/`

## 02b Startseite `/`
- [x] T1 `HeroBackground` (next/image, `fill`, `loading="eager"` + `fetchPriority="high"` – `priority` ist seit Next 16 veraltet, Alt-Text) + Test
- [x] T2 `ArcMenu` (Glas-Halbkreis, Bogen-SVG, 3 Icon-Buttons + Label-Pills aus `navigation.ts`) + Test: 3 Links, richtige `href`s
- [x] T3 Responsive: Desktop rechts / Handy unten; Fokus-Ring terracotta, Tastatur-Reihenfolge
- [x] T4 Seite `/` zusammensetzen, Name oben links; visueller Abgleich mit `screen.png`

## 02c Unterseiten + Top-Navigation
- [ ] T1 `TopNav` (Glas-Leiste oben, Handy unten, Name → `/`, aktiver Eintrag als forest-Pill via `usePathname`) + Test
- [ ] T2 `ComingSoon` + Test
- [ ] T3 `/animals`, `/boxes`, `/humans` als Platzhalter mit TopNav (gemeinsames Layout `(sections)/layout.tsx`)
- [ ] T4 `npm test`, `npm run lint`, `npm run build` grün

## Lernziel
Next.js App Router (Layouts, Route Groups, Routen als Ordner), `next/link`, `next/image`, `next/font`,
Tailwind-4-Theme-Tokens (`@theme`), Komponenten-Tests mit Testing Library

## Nicht Teil davon
Inhalte der Unterseiten (→ eigene Inkremente), Kennzahlen, Login, Backend-Änderungen
