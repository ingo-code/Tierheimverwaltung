# Inkrement TS-M1: Konten – Personal und Interessent:innen

## Ziel
Mitarbeitende und Interessent:innen können sich getrennt anmelden. Interessent:innen registrieren sich selbst,
mit Pflicht-Profilfoto.

## Entscheidungen
- F20: Konto mit Passwort, **Sanctum**, zwei Guards: `web` (Model `User` = Personal), `adopter` (Model `Adopter`)
- F32: Profilfoto Pflicht, Komprimierung über `StoreCompressedImage` (aus S4)
- Profilfotos sind personenbezogen → Disk `local` (nicht öffentlich), Auslieferung über `URL::temporarySignedRoute`
- Frontend spricht serverseitig mit Laravel (wie Inkr. 03) → Token-basierte Sanctum-Auth (Bearer), Token im httpOnly-Cookie des Next-Servers
- Vorgezogen aus Inkrement 10 (KONZEPT)

## Akzeptanzkriterien
- [ ] `php artisan install:api` / Sanctum eingerichtet, Guard `adopter` in `config/auth.php`
- [ ] Migration `adopters` (`name`, `email` unique, `password`, `photo_path`, `phone` NULL, `email_verified_at` NULL)
- [ ] `POST /api/adopter/register` (multipart: `name, email, password, password_confirmation, photo`) → `201` + Token
- [ ] `POST /api/adopter/login` → Token; falsche Daten → `422`; `POST /api/adopter/logout`
- [ ] `POST /api/staff/login` / `logout` für `User` (Seeder: 1 Demo-Mitarbeiterin)
- [ ] Middleware-Gruppen: Personal-Routen (`/api/animals*`, `/api/animal-cards`, `/api/areas`) nur für `User`,
      Matching-Routen nur für `Adopter`. Gegentest: ein Adopter-Token auf einer Personal-Route → `403`/`401`
- [ ] `GET /api/media/adopters/{adopter}` (signiert) liefert das Profilfoto; ohne gültige Signatur → `403`
- [ ] Bestehende Tests aus 03/S1–S5 laufen mit `actingAs` weiter grün
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
Sanctum-Tokens, mehrere Guards, Hashing, Middleware, Signed URLs, private Disks

## Nicht Teil davon
Oberflächen für Login/Registrierung (Design fehlt), E-Mail-Verifizierung, Passwort vergessen, Rollen (F34: alle Mitarbeitenden gleich)
