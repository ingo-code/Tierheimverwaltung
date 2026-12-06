# Inkrement TS-M3: Matches bearbeiten + Vermittlung

## Ziel
Das Personal sieht eingegangene Likes und bestätigt oder lehnt sie ab. Die Person sieht bestätigte Matches
genau einmal im Match-Screen. Wird ein Tier vermittelt, verschwindet es und offene Likes werden abgelehnt.

## Entscheidungen
- F23: das Personal bestätigt; F34: **alle** Mitarbeitenden dürfen das
- F27/F29: Match-Screen-Daten inkl. Gehege (`ConfirmedMatchResource`), Gesundheit weiter öffentlich
- F28: vermittelte Tiere erscheinen nicht mehr als Kandidat; Swipe darauf → `410 Gone`
- F33: bei Vermittlung werden offene Matches (`new` und `confirmed`) automatisch `rejected` (`rejection_reason = animal_adopted`) – auch bestätigte, damit kein Match-Screen ein vermitteltes Tier zeigt
- Minimaler Tier-Status `in_shelter` | `adopted` (Inkr. 06 erweitert ihn später)

## Akzeptanzkriterien
- [x] Migration: `animals.status` (Enum `AnimalStatus`, Standard `in_shelter`); Kandidaten (M2) und Karten (S5) filtern darauf
- [x] `GET /api/matches?status=new` (Personal) → Liste mit Person (Name, E-Mail, signierte Foto-URL) und Tier
- [x] Action `HandleMatch`: `confirmed` oder `rejected` (`rejection_reason = declined`), setzt `handled_by`/`handled_at`;
      nur aus `new` heraus erlaubt, sonst `422`
- [x] `PATCH /api/matches/{match}` `{status}` (Personal)
- [x] Action `MarkAnimalAdopted` (Transaktion): Tier → `adopted`, der auslösende Match → `adopted`, alle übrigen `new` und `confirmed` → `rejected`
- [x] `POST /api/animals/{animal}/adopt` `{match_id}` (Personal)
- [x] `POST /api/matching/swipes` auf ein vermitteltes Tier → `410`
- [x] `GET /api/matching/matches/unseen` (Adopter) → `ConfirmedMatchResource` (nur eigene, `confirmed`, `seen_by_adopter_at` NULL)
- [x] `POST /api/matching/matches/{match}/seen` → setzt `seen_by_adopter_at`; Policy: nur der eigene Match, sonst `403`
- [x] Tests grün, Pint grün

## Lernziel (Laravel)
Status-Übergänge mit Enums, Policies, Transaktionen über mehrere Tabellen, Route Model Binding mit Autorisierung

## Nicht Teil davon
E-Mails (→ M4), Oberfläche „Eingegangene Anfragen“ (Design fehlt)
