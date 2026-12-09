# Task: Tier umsetzen – Oberfläche

**Herkunft:** Box-Management (BX-1, Entscheidung B7) · **Betrifft:** Tierakte, Box-Seite

Ein belegtes Gehege lässt sich nur löschen, wenn das Tier vorher umgesetzt wurde.
Das Backend kann das schon (`POST /api/animals/{animal}/placements`, TS-S2), es gibt aber noch **keine Oberfläche** dafür.

- [ ] Klären, wo umgesetzt wird (Tierakte und/oder Gehege-Karte) → Design nötig
- [ ] Auswahl nur freier Gehege, deren Bereich die Tierart erlaubt
