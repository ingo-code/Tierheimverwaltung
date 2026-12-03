# Inkrement TS-M4: Nachricht ans Tierheim + Ablehnungs-Mail

## Ziel
Nach einem Match kann die Person dem Tierheim eine Nachricht schreiben. Wird ihr Like abgelehnt oder das Tier
vermittelt, erfährt sie es per E-Mail.

## Entscheidungen
- F30: „Nachricht senden“ = E-Mail ans Tierheim (`.env` `SHELTER_MAIL`), `reply-to` = Person, kein Chat
- F35: Ablehnung per E-Mail; Text nach `rejection_reason`:
  `declined` → „Leider passt es mit {Tier} gerade nicht“, `animal_adopted` → „{Tier} hat ein neues Zuhause gefunden“,
  jeweils mit Link zur Tierart-Auswahl
- Versand über die Queue, **erst nach dem Commit** (`afterCommit`); lokal `MAIL_MAILER=log`

## Akzeptanzkriterien
- [ ] `POST /api/matching/matches/{match}/message` `{text}` (Adopter): FormRequest Pflicht, max. 2000; Policy: nur eigener, bestätigter Match
- [ ] Action `SendMatchMessage` + Mailable `MatchMessageMail` (Markdown-Mail, deutsch). Test mit `Mail::fake()`: Empfänger, Reply-To, Inhalt
- [ ] Notification `MatchRejectedNotification` (Kanal `mail`, `ShouldQueue`, `afterCommit`)
- [ ] Wird ausgelöst von `HandleMatch` (declined) **und** `MarkAnimalAdopted` (animal_adopted). Test mit `Notification::fake()` für beide Fälle
- [ ] Wird die Transaktion zurückgerollt, geht keine Mail raus (Test)
- [ ] Queue-Treiber `database`, Hinweis `php artisan queue:work` in CLAUDE.md-Befehlen
- [ ] Tests grün, Pint grün

## Lernziel (Laravel)
Mailables, Notifications, Queues, `afterCommit`, `Mail::fake()` / `Notification::fake()`

## Nicht Teil davon
Mail bei Bestätigung (die Person sieht den Match-Screen, F27), HTML-Mail-Design, Chat
