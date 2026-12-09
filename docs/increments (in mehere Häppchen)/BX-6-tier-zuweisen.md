# Inkrement BX-6: Passendes Tier einem freien Gehege zuweisen

## Ziel
Auf der Box-Seite setzt das Personal ein Tier ohne Gehege in ein freies Gehege – ohne Umweg über „Neues Gehege anlegen“.

## Entscheidungen (mit dir abgestimmt, 2026-12-09)
- B17: Button **„+ Tier“ im Kartenkopf** neben dem Badge „Frei“ → öffnet einen Dialog; der Grundriss bleibt wie im Design
- B18: Zur Auswahl stehen **nur Tiere ohne Gehege**, deren Tierart der Bereich erlaubt (wie beim Anlegen)
- B19: Tier herausnehmen / umsetzen **nicht** jetzt → bleibt in `docs/Global/tier-umsetzen-oberflaeche.md`
- B20: Kein eigenes Design – Dialog im Stil des Lösch-Dialogs (gleicher Rahmen, Feld-Stil der Anlegen-Seite, grüner Button)

## Bausteine, die es schon gibt (Wiederverwendung)
- Backend: `POST /api/animals/{animal}/placements` `{enclosure_id, reason}` inkl. aller Regeln (TS-S2, BX-1)
- Backend: `GET /api/enclosures/form-options` liefert pro Bereich die passenden freien Tiere (BX-5)
- Frontend: Rahmen von `ConfirmDeleteDialog`, `Field`/`stitchInputClasses`, `EnclosureCard`

## Schritte
1. Backend: Karte liefert zusätzlich `area_id` (damit das Frontend die Tierliste des Bereichs findet) – Test zuerst
2. API-Client: `placeAnimal(animalId, enclosureId)` + Test
3. Dialog-Rahmen aus `ConfirmDeleteDialog` herauslösen (`DialogShell`), Lösch-Dialog nutzt ihn weiter
4. `AssignAnimalDialog` + Button „+ Tier“ in `EnclosureCard` + Tests
5. Box-Seite: Tierlisten laden, Server Action `assignAnimalAction`, Fehler im Dialog anzeigen
6. Im Browser durchspielen

## Akzeptanzkriterien
- [x] Freies Gehege zeigt „+ Tier“; gibt es kein passendes Tier, ist der Button gesperrt (Tooltip „Kein passendes Tier ohne Gehege“)
- [x] Dialog listet nur passende Tiere ohne Gehege, „Zuweisen“ setzt das Tier hinein, Karte zeigt danach „Belegt“ mit Foto
- [x] Fehler aus Laravel (z. B. inzwischen belegt) erscheinen im Dialog (Unit-Tests)
- [x] Tests grün (Backend Housing 69, Frontend 178), Pint/Lint/Typen grün, im Browser durchgespielt

## Hinweis Demo-Daten
Im Seeder sitzen alle 10 Tiere in einem Gehege → alle „+ Tier“-Buttons sind gesperrt, bis ein neues Tier aufgenommen wird (Tierakte → „Tier anlegen“).

## Lernziel
Laravel: bestehenden Endpunkt wiederverwenden statt neuen bauen, Resource erweitern.
Next.js: `useActionState` in einem Dialog, Server Action mit gebundenen Argumenten.

## Nicht Teil davon
Tier herausnehmen, Tier umsetzen (→ Global)
