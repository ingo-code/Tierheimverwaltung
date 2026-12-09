# Inkrement BX-2: Füllstände Wasser & Futter (Sensor-Simulation)

## Ziel
Jedes Gehege zeigt, wie voll Wasser und Futter sind. Die Werte sinken, solange ein Tier im Gehege ist. Nach „Aufgefüllt“ sind sie wieder bei 100 %.

## Entscheidungen
- B3: Gespeichert werden nur **Messwerte** (Zeitpunkt + Stand). Der aktuelle Stand wird beim Abruf berechnet, nichts läuft im Hintergrund
- Eine Tabelle für beide Vorräte: `supply_readings` (`enclosure_id`, `kind` = `water|food`, `level` 0–100, `measured_at`) → eine Logik für beide (DRY).
  Statt `supply_refills`, damit der Seeder auch Stände unter 100 % setzen kann. Auffüllen = Messwert mit 100 %
- B4: Verbrauch steht im Enum `SupplyKind` (Wasser 5 %/h, Futter 3 %/h), Schwelle „niedrig“ ≤ 25 %
- B5: Verbraucht wird nur in Zeiträumen, in denen das Gehege belegt war (Überschneidung mit Placements)
- Kein Messwert vorhanden → seit Anlage des Geheges 100 %
- Die Berechnung ist eine reine Klasse ohne DB/Framework (`SupplyLevel` + `OccupancyPeriod` in `Domain/Housing`), deshalb leicht als Unit-Test prüfbar
- Nebenbei behoben: `StorePlacementRequest` lehnt gelöschte Gehege ab (`Rule::exists()->withoutTrashed()`)

## Akzeptanzkriterien
- [x] Migration `supply_readings` + Model + Enum `SupplyKind` (Rate, Label)
- [x] `SupplyLevel::afterConsumption(start, since, now, rate, periods)` → 0–100, nie negativ (Unit-Tests: frei = kein Verbrauch, teilweise belegt, leer bei 0)
- [x] `Enclosure::supplyLevel(SupplyKind)` liefert `{percent, is_low}`
- [x] Action `RefillSupply` + `POST /api/enclosures/{enclosure}/refills` `{kind}` → `201`, Stand 100 %
- [x] Ungültiges `kind` → 422; gelöschtes Gehege → 404
- [x] Seeder: unterschiedliche Start-Messwerte (Werte aus dem Design), damit die Demo zwischen rot und voll streut
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
Backed Enums mit Methoden, `Carbon`-Zeitrechnung, Zeit im Test einfrieren (`$this->travelTo()`), Domain-Logik ohne Framework

## Nicht Teil davon
Echte Sensoren, Historie/Diagramm der Verbräuche
