# Task: Schutz gegen Angriffe aus dem Netz

**Herkunft:** Veröffentlichung der Live-Demo (2026-12-13) · **Betrifft:** Backend, Frontend, Server

## Erledigt
- [x] Registrierung begrenzt wie der Login (6 pro Minute und IP)
- [x] Limit pro Besucher:in im Frontend: 300 Anfragen, davon 60 schreibende, pro Minute (`frontend/src/proxy.ts`)
- [x] Fotos mit übergroßen Pixelmaßen („Bildbomben“) werden abgelehnt (`PhotoUpload`)
- [x] Manipulierte IDs aus Server Actions können keine andere API-Route erreichen (`apiUrl` in `client.ts`)
- [x] Sicherheits-Header: CSP, HSTS, Schutz gegen Einbetten und MIME-Sniffing
- [x] Pakete mit bekannten Lücken aktualisiert (`composer audit`, `npm audit`)
- [x] Entwicklungs-Datenbank nur noch auf 127.0.0.1 erreichbar
- [x] Personal-Login im Frontend, Token nur im httpOnly-Cookie (`docs/Global/rollen-in-der-oberflaeche.md`)

## Offen
- [ ] Login-Limit pro Besucher:in: Laravel sieht nur die Adresse des Next-Servers, 6 Versuche pro Minute gelten darum für alle zusammen
- [ ] Ablaufdatum für Login-Tokens (Sanctum `expiration` ist nicht gesetzt)
- [ ] Laravel Pint ab 1.32.2 (braucht PHP 8.3; betrifft nur die Entwicklung, nicht das Demo-Image)
- [ ] `composer audit` und `npm audit` in die CI aufnehmen
