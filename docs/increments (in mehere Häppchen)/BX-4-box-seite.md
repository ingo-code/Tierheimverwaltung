# Inkrement BX-4: Box-Seite `/boxes` (Frontend)

## Ziel
Das Personal sieht alle Gehege genau wie im Design: Belegung, Tier, Wasser und Futter. Es kann auffüllen, blättern und freie Gehege löschen.

## Entscheidungen
- B12: oben die bestehende `TopNav`, darunter der Header aus dem Design (Icon `fence`, „Tierheim & Gehege“, „Box- & Gehege-Management“, Umschalter, Zähler, Button)
- Design-Tokens aus `box_gehege_management.html` (Instrument Sans / Alata / Red Hat Mono wie im Matching-Bereich über `next/font`)
- B8: Der Umschalter und die Seitenzahl stehen in der URL (`?per_page=6&page=2`); Blättern **mittig unter dem Raster** („‹ Seite 1 von 3 ›“, bei einer Seite ausgeblendet).
  Erlaubte Seitengrößen liefert Laravel in `meta.page_sizes` – die Regel steht nur im Backend
- Klick auf Foto/Namen des Tieres führt zur Tierakte `/animals/{id}`
- Eigene Route-Gruppe `(box-management)` mit gemeinsamem `StitchLayout` (auch von der Tierakte genutzt); URL bleibt `/boxes`
- B6: In der Wasser- und der Futter-Kachel jeweils ein runder Icon-Button (refresh) **neben der Prozentzahl**, Tooltip „Wasser aufgefüllt“ (Server Action → `POST …/refills`)
- B7: Lösch-Dialog wie im Design; bei belegten Gehegen ist der Lösch-Button deaktiviert (Tooltip „Erst Tier umsetzen“)
- „Neues Gehege anlegen“ verlinkt auf `/boxes/new` (bis BX-5 ein Platzhalter `ComingSoon`)
- Wiederverwendung (CLAUDE.md 5.1): `DeleteAnimalDialog` → **`ui/ConfirmDeleteDialog`** (Tierakte + Box), `pillClasses` und `DeleteIcon` nach `ui/` bzw. `icons/`, `DataLoadError` mit eigener Meldung, `ComingSoon` für `/boxes/new`
- Icons `fence` und `pet_supplies` sind vereinfacht nachgezeichnet (keine Material-Pfade verfügbar)

## Akzeptanzkriterien
- [x] API-Client `lib/api`: `listEnclosures`, `refillSupply`, `deleteEnclosure`
- [x] Komponenten `EnclosureCard`, `SupplyGauge` (Wasser/Futter, einmal gebaut, zweimal genutzt), `BoxManagement` (Header, Umschalter, Blättern) + Vitest-Tests
- [x] Freie Karte: „Box verfügbar“ + „Kein Tier zugewiesen“; belegt: Foto + „Name · Tierart“
- [x] Balken ≤ 25 % rot (aus `is_low` vom Backend, keine Logik im Frontend)
- [x] Mobil 1 Spalte, ab `lg` 2 Spalten
- [x] `npm test`, `npm run lint`, `npm run build` grün; visuell im Browser mit dem Design-HTML verglichen

## Lernziel (Next.js)
Search Params als Zustand, Server Actions mit `refresh()` (wie in der Tierakte), `.bind()` für Server Actions pro Karte, Client Components nur für Dialog und Auffüll-Button

## Nicht Teil davon
Anlegen-Formular (→ BX-5)
