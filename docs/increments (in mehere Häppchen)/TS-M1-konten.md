# Inkrement TS-M1: Konten – Personal und Interessent:innen

## Ziel
Mitarbeitende und Interessent:innen können sich getrennt anmelden. Interessent:innen registrieren sich selbst,
mit Pflicht-Profilfoto.

## Entscheidungen
- F20: Konto mit Passwort, **Sanctum**, Models `User` (Personal) und `Adopter` (Interessent:innen)
- **2026-12-03: Token-Abilities statt eigenem Guard** – Personal-Tokens `staff`, Interessenten-Tokens `adopter`,
  Middleware `abilities:staff` bzw. `abilities:adopter` (gleiche Trennung, einfacher)
- **2026-12-03: Service-Token fürs Frontend** – `php artisan staff:token {email}` erzeugt ein Personal-Token,
  der Next-Server schickt es aus `API_TOKEN` mit (bis es eine Login-Oberfläche gibt)
  → **2026-12-14 abgelöst** durch die Anmeldung, siehe `docs/Global/rollen-in-der-oberflaeche.md`
- Login-Versuche begrenzt (`throttle`, 6 pro Minute)
- **2026-12-13:** Registrierung ebenso begrenzt (`throttle:register`, 6 pro Minute und IP, eigener Zähler)
- F32: Profilfoto Pflicht, Komprimierung über `StoreCompressedImage` (aus S4)
- Profilfotos sind personenbezogen → Disk `local` (nicht öffentlich), Auslieferung über `URL::temporarySignedRoute`
- Frontend spricht serverseitig mit Laravel (wie Inkr. 03) → Token-basierte Sanctum-Auth (Bearer), Token im httpOnly-Cookie des Next-Servers
- Vorgezogen aus Inkrement 10 (KONZEPT)

## Akzeptanzkriterien
- [x] Sanctum eingerichtet, Middleware-Alias `abilities`
- [x] Migration `adopters` (`name`, `email` unique, `password`, `photo_path`, `phone` NULL, `email_verified_at` NULL)
- [x] `POST /api/adopter/register` (multipart: `name, email, password, password_confirmation, photo`) → `201` + Token
- [x] `POST /api/adopter/login` → Token; falsche Daten → `422`; `POST /api/adopter/logout`
- [x] `POST /api/staff/login` / `logout` für `User` (Seeder: 1 Demo-Mitarbeiterin)
- [x] Middleware-Gruppen: Personal-Routen (`/api/animals*`, `/api/animal-cards`, `/api/areas`) nur für `User`,
      Matching-Routen nur für `Adopter`. Gegentest: ein Adopter-Token auf einer Personal-Route → `403`/`401`
- [x] `GET /api/media/adopters/{adopter}` (signiert) liefert das Profilfoto; ohne gültige Signatur → `403`
- [x] Bestehende Tests aus 03/S1–S5 laufen mit Personal-Token weiter grün
- [x] `GET /api/staff/me`, `GET /api/adopter/me`
- [x] `php artisan staff:token {email}` + Frontend schickt `API_TOKEN` als Bearer mit
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
Sanctum-Tokens, mehrere Guards, Hashing, Middleware, Signed URLs, private Disks

## Nicht Teil davon
Oberflächen für Login/Registrierung (Design fehlt), E-Mail-Verifizierung, Passwort vergessen, Rollen (F34: alle Mitarbeitenden gleich)
