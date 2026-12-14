# Architektur: Tierslider (TierMatching-Karten)

> Status: **Architektur vollständig entschieden und freigegeben (2026-12-03)** – noch kein Code.
> Grundlage: `docs/features (was ich gerne hätte)/TierMatching.md`, `docs/design/Tierslider/DESIGN.md` + `code.html`,
> `docs/KONZEPT.md`, Inkrement 03 (Model `Animal`, API englisch, UI deutsch).

---

## 0. Entscheidungen (2026-12-03)

| # | Thema | Entscheidung |
|---|---|---|
| F1 | Zweck | **Matching mit Interessent:innen**: Swipes werden gespeichert, aus Likes entstehen Matches |
| F3 | Gehege | **`placements` mit Historie** (wer war wann wo) |
| F5 | Ampel | **3 Stufen speichern** (`healthy`/`observation`/`acute`), Karte zeigt **2 Farben** (Grün / Rot) |
| F8 | Fotos | **Laravel-Filesystem (Disk `public`)**, beim Upload **verkleinert und als WebP komprimiert** (wenig Platz) |
| F9 | Tierarten | **Hunde und Katzen**: `Species` = `dog` \| `cat` |
| F11 | Kartenreihenfolge | **Egal.** Technisch stabil nach `id` sortiert (nötig für Cursor-Pagination) |
| F12 | Laden | **Cursor-Pagination** (20er-Seiten), nachladen, am Ende Leerzustand |
| F14 | Tippen auf Karte | **Keine Aktion** |
| F15 | Pfeile Handy | **Wie Desktop: mittig, links und rechts neben der Karte** |
| F16 | Schrift | **`code.html` gilt** → Plus Jakarta Sans |
| F18 | Reihenfolge | **Kein vertikaler Schnitt**: erst Backend-Bausteine, dann Frontend |
| F19 | Sichtbarkeit | **Reduzierte Karte für Externe**: kein Gehege, keine Diagnose; Ampel nur „Gesund“ / „Besondere Pflege nötig“ |
| F20 | Konto | **Konto mit Passwort**: Sanctum, eigener Guard `adopter`, Model `Adopter` getrennt von `User` |
| F21 | Pfeile/Swipe | **Links = „Passt nicht“ (pass), rechts = „Interessiert“ (like)**, kein „Zurück“ |
| F22 | Rückgängig | **Nein.** Swipes sind endgültig und unveränderlich |
| F23 | Match | **Personal bestätigt**: Like → Match `new` → Personal bestätigt → Person wird informiert |
| F24 | Passung | **Keine „unpassenden“ Tiere**, kein Score. Unterschieden wird **nur nach Tierart** |
| F25 | Pfeile klein | **Handy: 40 px Pfeile, 8 px Abstand** zur Karte |
| F26 | Tierart-Auswahl | **Eigener Screen vor dem Slider**: zwei große Buttons mit Hunde- bzw. Katzenbild |
| F27 | Benachrichtigung | **Match-Screen mit Bild**, sobald das Personal bestätigt hat (Design-Bild folgt) |
| F28 | Vermitteltes Tier | **Karte verschwindet aus dem Slider** (Kandidaten nur mit Status „im Bestand“) |
| F29 | Gehege nach Match | **Nach bestätigtem Match sichtbar** (Match-Screen zeigt „Balu · Gehege A3“), im Slider weiterhin nicht |
| F30 | „Nachricht senden“ | **E-Mail ans Tierheim**: Formular → Laravel-Mail ans Personal, kein Chat-System |
| F31 | Schriften | **Jede Seite wie ihre HTML**: Slider Plus Jakarta Sans, Match-Screen Instrument Sans + Alata |
| F32 | Profilfoto | **Freiwillig** (seit 2026-12-14, vorher Pflicht), gleiche Komprimierung wie Tierfotos |
| F33 | Likes bei Vermittlung | **Automatisch `rejected`**, sobald ein Tier vermittelt wird |
| F34 | Wer bestätigt | **Alle Mitarbeitenden** (jeder eingeloggte `User`). Keine Rollenprüfung nötig |
| F26a | Design Tierart-Auswahl | **Freigegeben**: `docs/design/Tierart-Auswahl/` (HTML + DESIGN.md) |
| F35 | Ablehnung mitteilen | **Ja.** Die Person erfährt es per E-Mail, wenn ihr Like abgelehnt wird oder das Tier vermittelt wurde |

**Folgen**
- Das Matching braucht Login **vor** Inkrement 10. Sanctum wird vorgezogen, mit zwei Guards: `web` (Personal) und `adopter` (Interessent:innen).
- Wegen F24 entfallen Tier- und Interessentenprofile und eine Score-Berechnung. Das Matching bleibt bewusst einfach
  („So einfach wie möglich“, CLAUDE.md).
- Der Slider gibt es in zwei Sichten: **intern** (Personal, volle Karte wie im Design) und **öffentlich** (Interessent:innen, reduziert).

---

## 1. Was die Karte zeigt

| Bereich | Beispiel `code.html` | Quelle | Intern | Öffentlich |
|---|---|---|---|---|
| Foto | `tier_balu.jpg` | `animal_photos` | ✔ | ✔ |
| Name | Balu | `animals.name` | ✔ | ✔ |
| Rasse | Golden-Retriever-Mischling | `animals.breed` | ✔ | ✔ |
| Gehege | `A3 · Hundeauslauf` | `placements` → `enclosures` → `areas` | ✔ | ✘ |
| Ampel + Text | 🔴 Chronischer Katzenschnupfen | `health_conditions` → `HealthSummary` | ✔ Diagnose | ✔ nur „Besondere Pflege nötig“ |

Die Karte selbst besitzt **keine eigenen Daten**. Sie liest aus den Modulen Animal, Housing, Health und Media.

---

## 2. Datenbank (PostgreSQL)

### 2.1 Bestand

```
animals                      (Inkr. 03)
 ├── id, species (dog|cat), name, breed, sex, color, birth_date, birth_date_estimated, timestamps, deleted_at
 │
 ├── animal_photos (1:n)     ── Media
 │     id, animal_id FK, path, width, height, size_bytes, is_primary bool, sort_order, created_at
 │     UNIQUE (animal_id) WHERE is_primary          ← Partial Index: max. 1 Hauptfoto
 │
 ├── placements (1:n)        ── Housing (Historie)
 │     id, animal_id FK, enclosure_id FK, placed_at, removed_at NULL, reason, placed_by FK users
 │     UNIQUE (animal_id) WHERE removed_at IS NULL  ← genau 1 aktuelles Gehege pro Tier
 │
 └── health_conditions (1:n) ── Health
       id, animal_id FK, label, severity (healthy|observation|acute), diagnosed_at, resolved_at NULL, note
       INDEX (animal_id) WHERE resolved_at IS NULL

areas                        „Hundeauslauf“, „Katzenhaus“
 └── id, name

enclosures (n:1 areas)       „A3“
 └── id, area_id FK, code UNIQUE, capacity int
```

Kapazität („A3: 3/4 belegt“) ist ein `COUNT` über offene Placements und wird nicht separat gespeichert.

### 2.2 Matching

```
adopters                     Interessent:innen (NICHT users = Mitarbeitende)
 └── id, name, email (eindeutig nur mit Passwort), password (hash) NULL bei Gästen, photo_path NULL (F32), phone NULL, email_verified_at, timestamps

swipes                       unveränderlich (kein Update, kein Delete)
 └── id, adopter_id FK, animal_id FK, decision (like|pass), created_at
     UNIQUE (adopter_id, animal_id)                  ← jedes Tier nur einmal pro Person

matches                      entsteht automatisch aus einem Like
 └── id, swipe_id FK UNIQUE, adopter_id FK, animal_id FK,
     status (new|confirmed|rejected|adopted), handled_by FK users NULL, handled_at NULL,
     rejection_reason (declined|animal_adopted) NULL, seen_by_adopter_at NULL, timestamps
```

**Vermittlung (F33):** Wechselt ein Tier auf „vermittelt“, setzt die Action `MarkAnimalAdopted` in derselben Transaktion
alle offenen Matches (`new` und `confirmed`) dieses Tiers auf `rejected` (`handled_by` = die handelnde Person). Der Match, der zur Vermittlung
geführt hat, wird `adopted`.

**Benachrichtigung (F35):** Wechselt ein Match auf `rejected` (durch das Personal oder automatisch über F33), wird nach dem
Commit der Transaktion die Notification `MatchRejectedNotification` (Kanal `mail`, über die Queue) an die Person geschickt.
Der Text unterscheidet zwei Fälle über das Feld `rejection_reason` (`declined` | `animal_adopted`):
„Leider passt es mit Luna gerade nicht“ bzw. „Luna hat ein neues Zuhause gefunden“. Er enthält einen Link zurück zur Tierart-Auswahl.
Es gibt keinen eigenen Screen dafür, weil kein Design existiert. Die E-Mail-Infrastruktur aus F30 wird wiederverwendet.

**Ablauf** (Action `RecordSwipe`, in einer DB-Transaktion):
1. Swipe speichern. Ein Duplikat ergibt `409 Conflict`, denn eine Entscheidung ist endgültig (F22).
2. Bei `like` wird ein Match mit Status `new` angelegt.
3. Das Personal setzt den Status auf `confirmed` oder `rejected` (Action `HandleMatch`). Bei `confirmed` wird die Person informiert (Notification, siehe F27).

**Kandidaten** (Query `ListCandidatesForAdopter(adopter, species, cursor)`):
Es sind Tiere im Bestand der gewählten Tierart, für die die Person noch nicht geswipt hat
(`whereDoesntHave('swipes', fn ($q) => $q->where('adopter_id', …))`).

---

## 3. Datenaufbereitung: DB bis Interface

```
 PostgreSQL
   ▼
 Eloquent Models + Relationen                       app/Domain/{Animal,Housing,Health,Media,Matching}/
   Animal::currentPlacement()  hasOne()->ofMany(...) mit removed_at IS NULL
   Animal::activeConditions()  hasMany()->whereNull('resolved_at')
   Animal::primaryPhoto()      hasOne()->where('is_primary', true)
   ▼
 Domain-Regeln (framework-frei, Unit-Tests)
   HealthSummary::fromConditions(...) → { status: healthy|ailment, label, more_count }
       Regel: das schwerste offene Leiden, bei Gleichstand das neueste; observation + acute → Rot
   EnclosureLabel → "A3 · Hundeauslauf"
   ▼
 Queries / Actions                                    app/Application/{Slider,Matching}/
   ListAnimalCards(filter, cursor)          – intern
   ListCandidatesForAdopter(...)            – öffentlich
   RecordSwipe, HandleMatch
     gemeinsamer Eager Load (DRY): ['currentPlacement.enclosure.area', 'activeConditions', 'primaryPhoto']
   ▼
 API Resources (Verträge)
   AnimalCardResource        – intern, volle Karte
   PublicAnimalCardResource  – öffentlich, reduziert
   ▼  HTTP/JSON
 Next.js API-Client (serverseitig)                    src/lib/api/  + TS-Typen
   ▼
 Server Components   /animals (intern), /matching (öffentlich, Login nötig)
   ▼
 Client Components (nur Darstellung + Gesten)         src/components/slider/
   CardDeck    – Stapel, Swipe, Pfeile, Tastatur, Nachladen, prefers-reduced-motion
   AnimalCard  – reine Anzeige; Gehege-Zeile nur, wenn im JSON vorhanden
   HealthBox   – mappt status → Farbe, keine Logik
   useSwipe    – Pointer-Gesten aus code.html als Hook
```

### 3.1 API-Endpunkte

| Methode | Pfad | Wer | Zweck |
|---|---|---|---|
| GET | `/api/animal-cards?species=&area=&cursor=` | Personal | Interner Slider |
| POST | `/api/adopter/register`, `/api/adopter/login` | öffentlich | Konto |
| GET | `/api/matching/species` | Adopter | Tierart-Auswahl: `[{species, label, open_count}]` |
| GET | `/api/matching/candidates?species=dog&cursor=` | Adopter | Karten zum Swipen |
| POST | `/api/matching/swipes` `{animal_id, decision}` | Adopter | Like/Pass → `201` / `409` |
| GET | `/api/matches?status=new` | Personal | Eingegangene Likes |
| PATCH | `/api/matches/{id}` `{status}` | Personal | Bestätigen / ablehnen |

```json
// GET /api/matching/candidates?species=cat   (öffentlich)
{
  "data": [
    {
      "id": 7,
      "name": "Luna",
      "breed": "Europäisch Kurzhaar",
      "species": "cat",
      "photo_url": "http://localhost:8000/storage/animals/7/9f2c.webp",
      "health": { "status": "ailment", "label": "Besondere Pflege nötig" }
    }
  ],
  "meta": { "next_cursor": "…" }
}
```

Grundsatz: Das Frontend bekommt **fertige Anzeigewerte**. Ob eine Zeile „Gehege“ erscheint, entscheidet allein die Resource.

### 3.2 Fotos (F8, F32)
- Upload: `POST /api/animals/{id}/photos` (Personal). Validierung: `image|mimes:jpeg,png,webp|max:10240`.
- Action `StoreAnimalPhoto` skaliert auf **max. 1200 px Kantenlänge** und speichert als **WebP mit Qualität ca. 80**.
  Das ergibt typisch 80–200 KB statt mehrerer MB. Bibliothek: `intervention/image` (GD-Treiber).
- Ablage: Disk `public`, Pfad `animals/{animal_id}/{uuid}.webp`. Der Dateiname ist zufällig, damit nichts überschrieben wird.
- Ohne Foto zeigt die Karte einen Platzhalter in `#E7E5E4` (Farbe aus `code.html`).
- Später ohne Codeänderung auf S3 umstellbar, weil nur `Storage::disk(...)` verwendet wird.
- **Wiederverwendung (Regel 5):** Die Komprimierung liegt in **einer** Action `StoreCompressedImage(file, directory, disk)`.
  Tierfotos und Profilfotos nutzen beide diese Action, statt sie doppelt zu bauen.
- **Profilfotos (F32)** sind personenbezogene Daten. Sie liegen deshalb auf der Disk `local` (nicht öffentlich) und werden über
  eine Route mit zeitlich begrenzter Signatur ausgeliefert (`URL::temporarySignedRoute`). Sehen dürfen sie nur die Person selbst und das Personal.
- Registrierung wird ein `multipart/form-data`-Request: `name, email, password, password_confirmation, photo` (Pflicht, `image|max:10240`).

### 3.3 Match-Screen (F27, F29, F30)

```json
// GET /api/matching/matches/unseen   (Adopter)
{
  "data": [
    {
      "id": 31,
      "headline_name": "Balu",
      "adopter_photo_url": "http://localhost:8000/api/media/adopters/5?signature=…",
      "animal": {
        "name": "Balu", "breed": "Golden-Retriever-Mischling",
        "photo_url": "…/animals/12/9f2c.webp",
        "enclosure_label": "Gehege A3",
        "health": { "status": "healthy", "label": "Gesund" }
      }
    }
  ]
}
```

- Eigene Resource `ConfirmedMatchResource`. Sie enthält das Gehege (F29), nutzt aber weiterhin die **öffentliche** Gesundheitsangabe (F19).
- **Schließen / Weiter entdecken** → `POST /api/matching/matches/{id}/seen`, danach zurück zum Slider.
- **Nachricht senden** → `POST /api/matching/matches/{id}/message` `{ text }` (FormRequest: Pflicht, max. 2000 Zeichen).
  Action `SendMatchMessage` verschickt eine Mailable `MatchMessageMail` an die Tierheim-Adresse (`.env` `SHELTER_MAIL`),
  `reply-to` = Adresse der Person. Versand über die Queue, lokal mit `MAIL_MAILER=log`. Nur der Besitzer des Matches darf senden (Policy).
- Design: `docs/design/Match/es_ist_ein_match.html` + daraus abgeleitete `DESIGN.md`.

### 3.4 Schriften im Frontend (F31)
Beide Schriftsysteme werden über `next/font/google` geladen und **pro Route-Segment** gesetzt:
Der Slider-Layout bekommt Plus Jakarta Sans, das Match-Layout Instrument Sans + Alata. Material Symbols (`close`, `star`, `chat_bubble`)
werden nur im Match-Layout geladen.

---

## 4. Frontend: Desktop und Handy

| | Desktop | Handy |
|---|---|---|
| Pfeile | 48 px, mittig links/rechts neben der Karte | **40 px**, mittig links/rechts, 8 px Abstand (F15, F25) |
| Karte | 360 × 500 px | Breite `min(360px, 100vw − 2·(Pfeilbreite + Abstand + page-margin))`, Seitenverhältnis 360:500 bleibt |
| Eingabe | Klick, Tastatur ← → | Swipe (Pointer Events) + Pfeile |
| Schrift | Plus Jakarta Sans (F16) | identisch |
| Matching | ← „Passt nicht“, → „Interessiert“ (`aria-label`) | identisch |

Auf dem Handy liegen die Pfeile neben der Karte und nicht darüber. Deshalb schrumpft die Karte, sie wird nicht überdeckt.

### 4.1 Ablauf für Interessent:innen (Screens)

```
Login/Registrierung → Tierart wählen (F26) → Slider (Swipe) → Leerzustand
                                                    ↑
             Match-Screen (F27), wenn ein Match bestätigt wurde ─┘ beim nächsten Öffnen
```

- **Tierart wählen** `/matching`: zwei große Buttons mit Hunde- bzw. Katzenbild. Die Auswahl wird zum Query-Parameter
  (`/matching/dog`, `/matching/cat`) und nicht gespeichert, so dass man jederzeit wechseln kann.
- **Match-Screen**: wird angezeigt, sobald ein bestätigter, noch nicht gesehener Match existiert.
  Dafür bekommt `matches` die Spalte `seen_by_adopter_at NULL`. Endpunkte: `GET /api/matching/matches/unseen`,
  `POST /api/matching/matches/{id}/seen`. **Design-Bild folgt** und kommt nach `docs/design/Match/`.
- **Vermittelte Tiere** (F28): Die Kandidaten-Query liefert nur Tiere „im Bestand“. Eine bereits geladene Karte bleibt bis
  zum nächsten Nachladen sichtbar; ein Swipe darauf liefert `410 Gone`, und die Karte wird übersprungen.

---

## 5. Backend-Modulschnitt

```
app/Domain/Animal/       Animal, Enums Species (dog|cat), Sex, Value Object Age
app/Domain/Housing/      Area, Enclosure, Placement, EnclosureLabel
app/Domain/Health/       HealthCondition, Enum Severity, HealthSummary
app/Domain/Media/        AnimalPhoto
app/Domain/Matching/     Adopter, Swipe, AnimalMatch, Enums Decision, MatchStatus
app/Application/Slider/  Queries/ListAnimalCards
app/Application/Matching/ Queries/ListCandidatesForAdopter, Actions/RecordSwipe, Actions/HandleMatch
app/Application/Media/   Actions/StoreAnimalPhoto
app/Http/                dünne Controller, FormRequests, Resources
```

Die Abhängigkeiten gehen in eine Richtung: Slider/Matching → Animal/Housing/Health/Media. Kein Kernmodul kennt den Slider.
(`Match` ist in PHP ein reserviertes Wort, deshalb heißt das Model `AnimalMatch`.)

---

## 6. Zuschnitt in Inkremente (erst Backend, dann Frontend – F18)

| # | Häppchen | Laravel lernt man dabei |
|---|---|---|
| 03 | Tier anlegen & auflisten (`Species` = dog/cat) | Migration, Model, Resource |
| S1 | Bereiche + Gehege (Stammdaten, Seeder) | `belongsTo`/`hasMany`, Seeder |
| S2 | Tier einem Gehege zuweisen (Historie) | `ofMany`, Partial Unique Index, Transaktion |
| S3 | Gesundheitszustände + `HealthSummary` | Enum, Value Object, Unit-Tests |
| S4 | Fotos hochladen + WebP-Komprimierung | File Upload, `Storage`, Bildverarbeitung |
| S5 | `GET /api/animal-cards` (intern) | Eager Loading, Cursor-Pagination |
| M1 | Registrierung (mit Pflicht-Profilfoto) + Login Interessent:innen | Sanctum, zweiter Guard, Hashing, Middleware |
| M2 | Kandidaten + Swipes speichern | Unique Constraint, `whereDoesntHave`, `409` |
| M3 | Matches für Personal bestätigen/ablehnen + „ungesehen“-Status | Enum-Status, Policies |
| M4 | Nachricht zum Match per E-Mail + Ablehnungs-Benachrichtigung | Mailable, Notifications, Queue, `afterCommit` |
| F1 | Frontend Slider Desktop (intern + öffentlich) | Client Component, `useSwipe`, Vitest |
| F2 | Tierart-Auswahl + Match-Screen | Routing, Server Components |
| F3 | Frontend Handy (alle Screens) | Responsive, Touch, Reduced Motion |

---

## 7. Noch offen

Nichts. Die Inkremente sind geschnitten: `docs/increments (in mehere Häppchen)/TS-00-uebersicht.md` (+ `TS-*.md`).
Fehlende Designs (Login/Registrierung, Anfragen-Liste Personal, Pflege-Oberflächen) sind dort unter „Bewusst nicht enthalten“ aufgeführt.
