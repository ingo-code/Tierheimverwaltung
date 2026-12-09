# Task: Wer hat's gemacht? – Personal bei Aktionen erfassen

**Herkunft:** Box-Management (BX-2) · **Betrifft:** Placements, Auffüllen, später Medikation

Aktionen des Personals (Tier umsetzen `placed_by`, Wasser/Futter auffüllen) speichern noch nicht, **wer** sie ausgeführt hat.
Das Backend kennt den Personal-Login (TS-M1), das Frontend schickt aber noch kein Personal-Token mit.

- [ ] Personal-Login im Frontend (Design fehlt)
- [ ] Danach `placed_by` / `refilled_by` aus `auth()->user()` füllen – einheitlich für alle Aktionen
