# Inkrement 05: Trinkwasserbedarf auf der Tierkarte

Feature: `docs/features (was ich gerne hätte)/trinwasserbedarfdertiere.md`

## Ziel
Jede Tierkarte (intern und öffentlich) zeigt unter „Gehege“ die Zeile **„Trinkwasser“** mit dem
Tagesbedarf als Spanne in Litern, z. B. „0,200–0,240 l / Tag“. Grundlage ist das neue, optionale
Feld **Gewicht (kg)**.

## Entscheidungen
- Faustregel **50–60 ml pro kg und Tag**, keine weiteren Faktoren (Alter, Krankheit, …)
- ~~Anzeige immer mit drei Nachkommastellen~~ → **Änderung 2026-12-09:** so wenige Nachkommastellen wie
  möglich: **eine**, außer beide Werte wären dann gleich → **zwei** (nur winzige Tiere: drei).
  Beispiele: 30 kg „1,5–1,8 l / Tag“, 12 kg „0,6–0,7 l / Tag“, 4 kg „0,20–0,24 l / Tag“
- Ohne Gewicht: Zeile bleibt sichtbar mit **„unbekannt“**
- Das Backend liefert den **fertigen Text** (`water_need.label`), auch „unbekannt“. Das Frontend
  rechnet und entscheidet nichts.
- Gewicht optional, **0,1–120 kg**, beim Anlegen (Formular) und Bearbeiten (API-PATCH)
- Bestandstiere bleiben ohne Gewicht („unbekannt“). Die Demo-Seeder bekommen realistische Gewichte.
- Design: gleiche `MetaRow` wie „Gehege“, keine eigene Design.md

## Akzeptanzkriterien
### Backend
- [x] Migration: `animals.weight_kg` `decimal(5,2)`, nullable
- [x] `Animal`: `weight_kg` fillable, Cast `decimal:2`
- [x] Reine Domain-Klasse `App\Domain\Animal\WaterNeed` (kennt weder DB noch HTTP)
      - `fromWeightKg(?float)`, `minMl()`, `maxMl()`, `label()`
      - Unit-Tests: 4 kg → „0,200–0,240 l / Tag“, 30 kg → „1,500–1,800 l / Tag“,
        krumme Werte runden auf ganze ml, `null` → „unbekannt“
- [x] `Animal::waterNeed(): WaterNeed`
- [x] `StoreAnimalRequest::fieldRules()`: `weight_kg` nullable, numeric, 0,1–120
      (gilt damit auch für `UpdateAnimalRequest`)
- [x] `AnimalResource` liefert `weight_kg`
- [x] `AnimalCardResource` und `PublicAnimalCardResource` liefern `water_need: { label }`
- [x] Feature-Tests: Anlegen und Bearbeiten mit Gewicht, Validierung (zu klein, zu groß, kein Wert
      erlaubt), beide Karten-Endpunkte mit und ohne Gewicht
- [x] `AnimalSeeder` mit Gewichten
- [x] Tests grün, Pint grün

### Frontend
- [x] Formular „Tier anlegen“: Feld „Gewicht (kg)“ (`type="number"`, `step="0.01"`), wird mitgesendet
- [x] Typen `AnimalCard`, `PublicAnimalCard`, `DeckCard`: `water_need: { label: string }`
- [x] `AnimalCard`: Zeile „Trinkwasser“ direkt unter „Gehege“ (auch ohne Gehege sichtbar)
- [x] Vitest grün, Lint grün, Build grün

## Lernziel (Laravel)
Migration, die eine Spalte zu einer bestehenden Tabelle hinzufügt, `decimal`-Cast,
Value Object im Domain-Kern, Resource-Komposition

## Nicht Teil davon
Bearbeiten-Formular im Frontend (gibt es noch nicht), Summe pro Gehege, Detailseite,
Einflussfaktoren wie Alter oder Krankheit
