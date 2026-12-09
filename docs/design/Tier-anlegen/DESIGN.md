# Design: Tier anlegen – Foto-Upload

Kein eigenes Bild: das Feld folgt dem Design-System aus `docs/Design.md`.

## Position
Formular „Tier anlegen“, über die **volle Breite** der Formularkarte,
unter „Geburtsdatum geschätzt“ und über dem Button „Tier speichern“.

## Feld „Foto“ (Pflicht, `*` in `terracotta` wie alle Pflichtfelder)
- Label wie `FormField` (`text-label-md text-ink`)
- Drop-Fläche: `rounded-md`, Rahmen **2px gestrichelt** `line` → beim Ziehen `forest`,
  Hintergrund `surface` → beim Ziehen `forest` mit 5 % Deckkraft
- Mindesthöhe 12rem, Inhalt mittig:
  - Text `text-body-md text-ink`: „Foto hierher ziehen oder **auswählen**“ (`auswählen` als Link-Optik `forest`, unterstrichen)
  - Hinweis `text-label-md text-ink-muted`: „JPG, PNG oder WebP, max. 10 MB. Das Tier sollte scharf und gut beleuchtet sein.“
- Mit Foto: Vorschau (max. 16rem hoch, `rounded`, `object-contain`), darunter Dateiname
  und Button „Anderes Foto wählen“ (`buttonClasses("ghost")`)
- Fehler: Rahmen `status-alert`, Meldungen darunter wie bei `FormField`
- Fokus: ganze Fläche ist per Tastatur erreichbar, Fokusring `terracotta` (`focus-ring`)
