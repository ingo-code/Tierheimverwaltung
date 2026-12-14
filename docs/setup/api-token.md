# Zugänge fürs Frontend

## Personal: anmelden unter `/login`

Neues Personal registriert sich unter `/register` („Ich gehöre zum Personal“) und wird unter `/humans/accounts` freigegeben.
Das erste Konto kommt aus dem Seeder:

```
cd backend
php artisan db:seed --class=StaffSeeder          # Demo-Mitarbeiterin mara@tierheim.test
```

Das Passwort kommt aus `DEMO_STAFF_PASSWORD` in `backend/.env`; fehlt es, gibt der Seeder ein zufälliges aus.
Der Seeder ändert ein vorhandenes Konto nicht. Neues Passwort für ein bestehendes Konto:

```
php artisan tinker --execute="App\Models\User::firstWhere('email', 'mara@tierheim.test')->update(['password' => 'DEIN-PASSWORT'])"
```

Nach der Anmeldung liegt das Token (Ability `staff`) im httpOnly-Cookie. `API_TOKEN` in `frontend/.env.local` wird nicht mehr gelesen.
Für direkte API-Aufrufe (curl) gibt es weiterhin `php artisan staff:token mara@tierheim.test`.

## Interessent:innen: Konto freiwillig

Ein Konto geht über `/register`, nötig ist es nicht: Gäste sehen Gehege und Tiere ohne Anmeldung. Beim ersten „Interessiert“ geben sie Name und E-Mail an (Foto freiwillig);
das Token (Ability `adopter`) merkt sich der Browser 90 Tage im httpOnly-Cookie. `ADOPTER_API_TOKEN` wird nicht mehr gelesen.
Für direkte API-Aufrufe: `php artisan adopter:token <email>`.
