# Task: Wer hat's gemacht? – Personal bei Aktionen erfassen

**Herkunft:** Box-Management (BX-2) · **Betrifft:** Placements, Auffüllen, später Medikation

Aktionen des Personals (Tier umsetzen `placed_by`, Wasser/Futter auffüllen) speichern noch nicht, **wer** sie ausgeführt hat.
Seit dem Personal-Login schickt das Frontend das Token der angemeldeten Person mit.

- [x] Personal-Login im Frontend
- [ ] Danach `placed_by` / `refilled_by` aus `auth()->user()` füllen – einheitlich für alle Aktionen
