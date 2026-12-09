# Inkrement BX-4: Box-Seite `/boxes` (Frontend)

## Ziel
Das Personal sieht alle Gehege genau wie im Design: Belegung, Tier, Wasser und Futter. Es kann auffüllen, blättern und freie Gehege löschen.

## Entscheidungen
- B12: oben die bestehende `TopNav`, darunter der Header aus dem Design (Icon `fence`, „Tierheim & Gehege“, „Box- & Gehege-Management“, Umschalter, Zähler, Button)
- Design-Tokens aus `box_gehege_management.html` (Instrument Sans / Alata / Red Hat Mono wie im Matching-Bereich über `next/font`)
- B8: Der Umschalter 2/4/6/8 und die Seitenzahl stehen in der URL (`?per_page=6&page=2`), darunter Blättern zurück/weiter
- B6: In der Wasser- und der Futter-Kachel jeweils ein kleiner Button „Aufgefüllt“ (Server Action → `POST …/refills`)
- B7: Lösch-Dialog wie im Design; bei belegten Gehegen ist der Lösch-Button deaktiviert (Tooltip „Erst Tier umsetzen“)
- „Neues Gehege anlegen“ verlinkt auf `/boxes/new` (bis BX-5 ein Platzhalter `ComingSoon`)
- Vorher prüfen, was sich wiederverwenden lässt: `Button`, `DataLoadError`, `ComingSoon`, Dialog aus der Tierakte (Tier löschen)

## Akzeptanzkriterien
- [ ] API-Client `lib/api`: `listEnclosures`, `refillSupply`, `deleteEnclosure`
- [ ] Komponenten `EnclosureCard`, `SupplyGauge` (Wasser/Futter, einmal gebaut, zweimal genutzt), `PageSizeSwitch`, `Pager` + Vitest-Tests
- [ ] Freie Karte: „Box verfügbar“ + „Kein Tier zugewiesen“; belegt: Foto + „Name · Tierart“
- [ ] Balken ≤ 25 % rot (aus `is_low` vom Backend, keine Logik im Frontend)
- [ ] Mobil 1 Spalte, ab `lg` 2 Spalten
- [ ] `npm test`, `npm run lint`, `npm run build` grün; visuell im Browser mit dem Design-HTML verglichen

## Lernziel (Next.js)
Search Params als Zustand, Server Actions mit `revalidatePath`, Client Component nur für den Dialog

## Nicht Teil davon
Anlegen-Formular (→ BX-5)
