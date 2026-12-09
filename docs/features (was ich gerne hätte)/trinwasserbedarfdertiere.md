Ich möchte auf der Seite http://localhost:3001/animals bei den Karten Animal ein Trinwasser bedarf der Tiere haben dies soll unter gehege angezeigt werden als Literangabe für jedes Tier. 

---

## Planungsstand (2026-12-08) – vollständig, wartet auf Freigabe

**++F++:** Trinkwasserbedarf

### Was schon klar ist
- **Ort:** Tierkarte im Slider auf `/animals` (`frontend/src/components/slider/AnimalCard.tsx`),
  neue Zeile direkt **unter „Gehege“** im selben Stil (`MetaRow`).
- **Einheit:** Liter pro Tier.
- **Logik nur im Backend:** Der Bedarf wird in Laravel berechnet und als Feld in den Karten-Daten
  geliefert (`Animal::toCard…` → `AnimalCardController`). Das Frontend zeigt den Wert nur an.

### Ist-Stand im Code
- Tierarten: nur **Hund** und **Katze** (`backend/app/Domain/Shared/Species.php`).
- Ein Tier hat heute **kein Gewicht**. Das Modell kennt nur Art, Name, Rasse, Geschlecht, Farbe
  und Geburtsdatum.
- Die Gehege-Zeile erscheint nur auf der **internen** Karte (Personal). Die öffentliche Karte für
  Adoptanten zeigt kein Gehege.
- Für dieses Feature gibt es noch keinen Design-Ordner (`docs/design/Trinkwasserbedarf/`).

### Entscheidungen (2026-12-08)
- **Berechnung:** neues Feld **Gewicht (kg)** am Tier. Das Backend rechnet nach der Faustregel
  **50–60 ml pro kg und Tag**.
- **Anzeige:** als **Spanne** in Litern pro Tag mit drei Nachkommastellen, z. B.
  „Trinkwasser 0,700–0,840 l / Tag“.
- **Fehlt das Gewicht:** Die Zeile bleibt sichtbar und zeigt **„unbekannt“**.
- **Sichtbarkeit:** auf der internen Karte **und** auf der öffentlichen Karte für Adoptanten.
  Auf der öffentlichen Karte steht die Zeile ohne Gehege-Zeile darüber.

- **Gewicht:** **optional**, erlaubt 0,1–120 kg, erfassbar in „Tier anlegen“ und „Tier bearbeiten“.
- **Faktoren:** vorerst **keine**. Es zählt nur Gewicht × 50–60 ml. Erweiterungen kommen später
  als eigenes Feature.
- **Orte:** **nur die Tierkarte**. Keine Detailseite, keine Summe pro Gehege.
- **Design:** gleiche `MetaRow` wie „Gehege“, Label **„Trinkwasser“**. Es gibt keine eigene
  Design.md.

### Annahmen (bitte bestätigen oder korrigieren)
- **Rundung (entschieden 2026-12-08):** immer **drei Nachkommastellen**, z. B. „0,200–0,240 l“
  (4-kg-Katze) oder „1,500–1,800 l“ (30-kg-Hund). Das entspricht genau Millilitern.
- **Bestandstiere:** Vorhandene Tiere in der Datenbank zeigen „unbekannt“, bis jemand das Gewicht
  einträgt. Die Demo-Seeder bekommen realistische Gewichte.
- **API:** Das Backend liefert immer `water_need: { label }` mit fertigem Text, auch
  „unbekannt“. Das Frontend zeigt nur das Label an.
- Umsetzung: `docs/increments (in mehere Häppchen)/05-trinkwasserbedarf.md`

### Umsetzung (Vorschlag für das Inkrement)
1. Backend: Migration `weight_kg` (decimal, nullable) und Validierung in den FormRequests zum
   Anlegen und Bearbeiten.
2. Backend: Berechnung als eigene, reine Domain-Klasse (z. B. `Domain/Animal/WaterNeed`) mit
   Pest-Unit-Tests für Rundung und Grenzen. Feld in interner und öffentlicher Karten-Resource.
3. Frontend: Gewichtsfeld in den Formularen „Tier anlegen“ und „bearbeiten“.
4. Frontend: Zeile „Trinkwasser“ in `AnimalCard` unter „Gehege“ mit Vitest-Test, Typ `DeckCard`
   erweitern.

### Danach
- Das Ergebnis der Planung kommt in diese Datei.
- Inkrement anlegen unter `docs/increments (in mehere Häppchen)/` (TDD, Pest + Vitest).
