# Inkrement BX-2: Füllstände Wasser & Futter (Sensor-Simulation)

## Ziel
Jedes Gehege zeigt, wie voll Wasser und Futter sind. Die Werte sinken, solange ein Tier im Gehege ist. Nach „Aufgefüllt“ sind sie wieder bei 100 %.

## Entscheidungen
- B3: Gespeichert wird nur das **letzte Auffüllen** (Zeitpunkt + Stand). Der aktuelle Stand wird beim Abruf berechnet, nichts läuft im Hintergrund
- Eine Tabelle für beide Vorräte: `supply_refills` (`enclosure_id`, `kind` = `water|food`, `level` 0–100, `refilled_at`) → eine Logik für beide (DRY)
- B4: Verbrauch steht im Enum `SupplyKind` (Wasser 5 %/h, Futter 3 %/h), Schwelle „niedrig“ ≤ 25 %
- B5: Verbraucht wird nur in Zeiträumen, in denen das Gehege belegt war (Überschneidung mit Placements)
- Kein Eintrag vorhanden → 100 % (neues Gehege ist voll)
- Die Berechnung ist eine reine Klasse ohne DB/Framework (`Domain/Housing/SupplyLevel`), deshalb leicht als Unit-Test prüfbar

## Akzeptanzkriterien
- [ ] Migration `supply_refills` + Model + Enum `SupplyKind` (Rate, Label)
- [ ] `SupplyLevel::calculate(level, refilledAt, occupiedIntervals, now, rate)` → 0–100, nie negativ (Unit-Tests: frei = kein Verbrauch, teilweise belegt, leer bei 0)
- [ ] `Enclosure::supplyLevel(SupplyKind)` liefert `{percent, is_low}`
- [ ] Action `RefillSupply` + `POST /api/enclosures/{enclosure}/refills` `{kind}` → `201`, Stand 100 %
- [ ] Ungültiges `kind` → 422; gelöschtes Gehege → 404
- [ ] Seeder: unterschiedliche Auffüll-Zeitpunkte, damit Demo-Werte zwischen rot und voll streuen
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
Backed Enums mit Methoden, `Carbon`-Zeitrechnung, Zeit im Test einfrieren (`$this->travelTo()`), Domain-Logik ohne Framework

## Nicht Teil davon
Echte Sensoren, Historie/Diagramm der Verbräuche
