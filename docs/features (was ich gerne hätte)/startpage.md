Für das Startpage Menu Tier Mensch Box soll Tier zu animal.md also zur animal seite verlinken.
Box zu box.md als zur Box unterseite und Mensch zu human.md  human Unterseite. Ein Großes Bild limks einn Menü siehe design.md

- Plane diese Feature mit mir durch stelle bei unklarheiten Fragen
-Speichere das Ergebnis was ich haben wollte zum Schluss ab

---

## Ergebnis der Planung (2026-11-29)

- **Name:** „Tierheim Waldblick“, kein Untertitel
- **Layout Desktop:** großes Bogen-Bild links, rechts Name + drei **Pill-Buttons** Tier · Box · Mensch
- **Layout Handy:** Bild oben (ca. halbe Höhe), darunter Name und Buttons
- **Bild:** freies Stockfoto (lokal in `frontend/public/images/`), später austauschbar
- **Links:** Tier → `/animals`, Box → `/boxes`, Mensch → `/humans`
- **Unterseiten:** vorerst Platzhalter („Kommt bald“) mit Navigationsleiste
- **Navigation auf Unterseiten:** schmale Glas-Leiste oben (Handy: unten), Name führt zur Startseite,
  aktiver Bereich markiert
- **Keine Kennzahlen** auf der Startseite (eigenes Inkrement später)
- **Zugriff:** vorerst ohne Login (→ Inkrement 10)
- **Design:** Startseiten-Design ist Basis der gemeinsamen `docs/Design.md`
- Umsetzung: `docs/increments (in mehere Häppchen)/02-startseite.md`

## Änderung 2026-12-01
- **Layout folgt exakt `docs/design/startpage/screen.png`**: vollflächiges Foto, rechts halbrundes Glas-Panel
  mit Bogen und drei runden Icon-Buttons (Box oben, Mensch Mitte, Tier unten) + Label-Pills.
  Ersetzt „Bogen-Bild links + Pill-Buttons“. Details: `02-startseite.md` (02a/02b/02c)
