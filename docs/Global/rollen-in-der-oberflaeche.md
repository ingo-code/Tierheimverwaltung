# Task: Personal und Interessent:innen in der Oberfläche trennen

**Herkunft:** Wunsch vom 2026-12-14 · **Betrifft:** Navigation, Tier, Box, Matching

## Wer sieht was
| Bereich | Gast / Interessent:in (ohne Anmeldung) | Personal (angemeldet) |
|---|---|---|
| Tier | direkt ins Matching | Übersicht, „Tier anlegen“, Tierakte, „Match freischalten“ |
| Box | nur ansehen und blättern | auffüllen, anlegen, löschen, Tier zuweisen |
| Matching | ja | nein, führt zur Tier-Übersicht |

## Entscheidungen
- Die Rechte prüft Laravel über die Token-Abilities `staff` / `adopter`. Das Frontend blendet nur aus und leitet weiter.
- Gehege und Tiere im Matching sind ohne Token lesbar, alles andere an Gehegen geht nur als Personal.
- **Gast-Matching:** Kein Login. Beim ersten „Interessiert“ fragt ein Dialog nach Name und E-Mail (Foto freiwillig),
  danach wird dieser Like gespeichert und nicht erneut gefragt. „Passt nicht“ eines Gastes wird nicht gespeichert.
- Gäste haben kein Passwort. Ihre E-Mail ist nicht geprüft, darum bekommt jede Angabe einen eigenen Eintrag und nie
  Zugriff auf einen vorhandenen. Eindeutig ist die E-Mail nur unter Konten mit Passwort.
- Das Personal-Token liegt im httpOnly-Cookie (12 Stunden), bei jedem Seitenaufruf prüft Laravel es über `/api/staff/me`.
- **Konten für alle (2026-12-14):** Ein `/login` und ein `/register` für Personal und Interessent:innen
  (`POST /api/login`, `POST /api/register`). Das Matching als Gast geht weiterhin ohne Konto.
  - Formular: Vorname, Name, E-Mail, Passwort und einmalig der Schalter „Ich gehöre zum Personal“.
  - „Personal“ ist eine Selbstauskunft: Das Konto hat kein Token, bis jemand vom Personal es unter `/humans/accounts`
    freigibt (`users.approved_at`). Ablehnen löscht die Anfrage.
  - Registriert sich ein Gast, behält er seinen Eintrag samt Likes. Eine E-Mail gehört nur zu einem Konto.
- „Match freischalten“ bestätigt einen eingegangenen Like (F23, F34) über `PATCH /api/matches/{match}`.

## Erledigt
- [x] Login-Seite, Abmelden, Rollenabfrage (`frontend/src/lib/auth/`)
- [x] Seiten nur für eine Rolle (`RoleGate.tsx`)
- [x] Box-Seite als reine Ansicht
- [x] Seite „Match freischalten“
- [x] Registrierung, gemeinsamer Login und „Personal freigeben“
- [x] TopNav auch im Matching, „Tier“ ist dort aktiv (nur der Vollbild-Screen „Es ist ein Match“ bleibt ohne)
- [x] Matching als Gast mit Kontaktdaten beim ersten Interesse

## Offen
- [ ] Design für `/login`, `/register`, `/humans/accounts` und `/animals/matches` – bisher nur aus Bausteinen des Design-Systems
- [ ] Datenschutzhinweis und Löschfrist für die Angaben der Gäste und Konten
- [ ] E-Mail-Adresse bei der Registrierung bestätigen, „Passwort vergessen“
- [ ] Meldet sich ein Gast an einem bestehenden Konto an, bleiben seine Likes beim Gast-Eintrag
- [ ] Gäste per E-Mail über einen freigeschalteten Match informieren – bisher sehen sie ihn nur im selben Browser
- [ ] Registrierungs-Limit pro Besucher:in (wie beim Login: 6 pro Minute für alle zusammen)
- [ ] Anfrage ablehnen in der Oberfläche (API kann es, verschickt eine Mail)
