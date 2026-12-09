# Task: Deutsche Validierungsmeldungen in Laravel

**Herkunft:** Box-Management (BX-5, Browser-Test) · **Betrifft:** alle Formulare (Tier anlegen/bearbeiten, Gehege anlegen, Matching …)

Laravels Standardmeldungen sind englisch, z. B. „The code has already been taken.“ am Feld „Gehegename“.
Eigene Fachregeln (z. B. „Gehege A3 ist bereits belegt.“) sind schon deutsch – nur die eingebauten Regeln nicht.

- [ ] `php artisan lang:publish`, deutsche Übersetzungen (`lang/de/validation.php`) anlegen, `APP_LOCALE=de`
- [ ] Feldnamen übersetzen (`attributes`: code → Gehegename, size_m2 → Gehegegröße …)
- [ ] Tests anpassen, die englische Texte erwarten
