# Die Tier-Like-Funktion

Stand: 2026-12-14 · Teil 1 erklärt sie einfach, Teil 2 fachlich, Teil 3 zeigt die Stellen im Code.

## 1. Einfach erklärt

Im Matching siehst du immer ein Tier auf einer Karte und entscheidest:

- **Nach rechts** (Pfeil, Wischen oder Taste →): „Interessiert“. Das ist ein **Like**.
- **Nach links** (Pfeil, Wischen oder Taste ←): „Passt nicht“.

Danach kommt die nächste Karte.

**Ein Like heißt: „Dieses Tier möchte ich gern kennenlernen.“** Er ist eine Anfrage an das Tierheim, keine Reservierung
und keine Zusage.

Ein Beispiel:

1. Jana wischt bei Dudley nach rechts.
2. Beim ersten Like fragt die App nach Name und E-Mail, damit das Tierheim Jana erreichen kann. Danach fragt sie nicht
   noch einmal.
3. Das Personal sieht Janas Interesse unter „Match freischalten“ und schaltet es frei.
4. Öffnet Jana das Matching wieder, erscheint „Es ist ein Match!“. Dort kann Jana dem Tierheim eine Nachricht schreiben.

## 2. Fachlich

### Begriffe
| Begriff | Bedeutung |
|---|---|
| **Swipe** | Entscheidung einer Person zu einem Tier: Like oder Pass |
| **Like** | „Interessiert“. Legt automatisch einen Match mit Status „neu“ an |
| **Pass** | „Passt nicht“. Das Tier wird dieser Person nicht mehr gezeigt |
| **Match** | Vorgang zum Like, über den das Personal entscheidet. „Es ist ein Match!“ sieht die Person erst nach der Freigabe |

### Weg eines Likes
```mermaid
stateDiagram-v2
    [*] --> Neu: Person liked ein Tier
    Neu --> Bestätigt: Personal schaltet frei
    Neu --> Abgelehnt: Personal lehnt ab
    Neu --> Vermittelt: Tier geht an diese Person
    Bestätigt --> Vermittelt: Tier geht an diese Person
    Neu --> Abgelehnt: Tier geht an jemand anderen
    Bestätigt --> Abgelehnt: Tier geht an jemand anderen
```

| Status | Was die Person merkt |
|---|---|
| Neu (`new`) | nichts, das Personal ist am Zug |
| Bestätigt (`confirmed`) | „Es ist ein Match!“ beim nächsten Öffnen des Matchings, aber keine E-Mail |
| Abgelehnt (`rejected`) | E-Mail, der Text richtet sich nach dem Grund |
| Vermittelt (`adopted`) | keine Nachricht aus der App |

Abgelehnt und vermittelt sind endgültig.

### Regeln
1. **Eine Entscheidung pro Person und Tier.** Sie ist endgültig, ein Rückgängig gibt es nicht (F22).
2. **Das Personal entscheidet**, nicht die App. Alle Mitarbeitenden dürfen das (F23, F34), die ältesten Likes stehen oben.
3. **Mehrere Personen dürfen dasselbe Tier liken.** Ein Like sperrt das Tier nicht.
4. **Wird ein Tier vermittelt,** lehnt die App alle anderen offenen Likes zu diesem Tier ab und schreibt den Personen (F33, F35).
   Vermittelte Tiere erscheinen nicht mehr im Matching (F28).
5. **Wird ein Tier gelöscht,** sind seine Likes ausgeblendet. Eine E-Mail gibt es dafür nicht.
6. **Es wird nichts berechnet.** Die App bewertet nicht, ob Person und Tier zusammenpassen (F24).

### Gast oder Konto
| | Gast | Person mit Konto |
|---|---|---|
| Like | beim ersten Mal nach Name und E-Mail, dann gespeichert | wird sofort gespeichert |
| Dialog abgebrochen | Like wird nicht gespeichert, die Karte kommt zurück | – |
| Pass | vor den Kontaktdaten nicht gespeichert, das Tier kann wieder auftauchen; danach gespeichert | wird gespeichert |
| Match wiederfinden | nur im selben Browser, höchstens 90 Tage | auf jedem Gerät nach der Anmeldung |

Das Personal liked nicht: Es wird vom Matching zur Tier-Übersicht geleitet.

### Grenzen heute
- Ablehnen und Vermitteln gehen nur über die API, in der Oberfläche gibt es nur das Freischalten.
- Die E-Mail-Adresse ist nicht geprüft.
- Meldet sich ein Gast an einem schon bestehenden Konto an, bleiben seine Likes beim Gast-Eintrag.
  Wer sich dagegen als Gast neu registriert, behält sie.

## 3. Im Code

Ablauf: Karte wischen → `swipeAction` (Next.js) → `POST /api/matching/swipes` → `RecordSwipe` → Tabellen `swipes` und `matches`.

| Aufgabe | Stelle |
|---|---|
| Karte, Pfeile, Tasten | `frontend/src/components/slider/CardDeck.tsx` |
| Wischgeste | `frontend/src/components/slider/useSwipe.ts` |
| Kontaktdaten beim ersten Like | `frontend/src/components/matching/MatchDeck.tsx`, `ContactDialog.tsx` |
| Like speichern | `backend/app/Application/Matching/Actions/RecordSwipe.php` |
| Freischalten oder ablehnen | `backend/app/Application/Matching/Actions/HandleMatch.php` |
| Vermitteln | `backend/app/Application/Matching/Actions/MarkAnimalAdopted.php` |
| Erlaubte Statuswechsel | `backend/app/Domain/Matching/MatchStatus.php` |

Antworten auf `POST /api/matching/swipes`, wenn nicht gespeichert wird:

| Code | Grund | Was die Oberfläche macht |
|---|---|---|
| 401 | Person noch unbekannt | Like: Kontaktdaten erfragen · Pass: nächste Karte |
| 409 | schon entschieden | nächste Karte |
| 410 | Tier ist vermittelt | nächste Karte |
| 422 | Tier gibt es nicht (mehr) oder Eingabe ungültig | Karte kommt zurück, „erneut versuchen“ |

`RecordSwipe` speichert Swipe und Match in einer **Transaktion**: entweder beides oder nichts. Dabei sperrt es das Tier
kurz (`lockForUpdate`), damit kein Like genau während einer Vermittlung durchrutscht. Doppelte Entscheidungen verhindert
zusätzlich die Datenbank (`UNIQUE (adopter_id, animal_id)`).

Tests: `backend/tests/Feature/Matching/SwipesTest.php`, `backend/tests/Feature/Matches/`.

Mehr dazu: [`ARCHITEKTUR.md`](ARCHITEKTUR.md), [Rollen in der Oberfläche](../../Global/rollen-in-der-oberflaeche.md)
