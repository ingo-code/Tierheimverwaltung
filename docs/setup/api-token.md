# Personal-Token fürs Frontend (seit TS-M1)

Alle Personal-Routen der API (`/api/animals*`, `/api/areas`, `/api/animal-cards` …) brauchen ein Sanctum-Token
mit der Ability `staff`. Solange es keine Login-Oberfläche gibt, schickt der Next-Server ein festes Token mit.

```
cd backend
php artisan db:seed --class=StaffSeeder          # Demo-Mitarbeiterin mara@tierheim.test
php artisan staff:token mara@tierheim.test       # letzte Zeile = Token
```

Token in `frontend/.env.local` eintragen (wird nicht committet):
```
API_TOKEN=1|abc…
```

Ohne Token antwortet die API mit `401`, das Frontend zeigt dann die Fehlerseite.
Interessent:innen bekommen eigene Tokens (Ability `adopter`) über `/api/adopter/register` bzw. `/api/adopter/login`.
