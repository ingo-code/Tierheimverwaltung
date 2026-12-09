# Inkrement BX-5: Gehege anlegen `/boxes/new`

> **Wartet auf dein Design** (B11): `docs/design/Gehäge/` – HTML + Abschnitt in DESIGN.md für die Anlegen-Seite.

## Ziel
Das Personal legt ein neues Gehege an und kann dabei direkt ein Tier hineinsetzen, das noch kein Gehege hat.

## Entscheidungen
- B10: Tierauswahl optional; zur Auswahl stehen nur Tiere ohne offenes Placement, deren Tierart der Bereich erlaubt (S2b)
- Anlegen + Platzieren in **einer** Transaktion (Action `CreateEnclosure` nutzt `PlaceAnimal`)

## Akzeptanzkriterien (vorläufig, Feinschliff nach Design)
- [ ] `POST /api/enclosures` `{area_id, code, size_m2, animal_id?}` → `201`
- [ ] Code eindeutig (auch gegenüber gelöschten? → beim Design klären), `size_m2` 1–999, Tier passt zum Bereich und ist frei → sonst 422 pro Feld
- [ ] `GET /api/animals?unplaced=1` (oder Ähnliches) für die Auswahl
- [ ] Seite `/boxes/new` nach Design, danach Weiterleitung auf `/boxes`
- [ ] Tests grün, Lint/Build grün

## Lernziel (Laravel)
Action ruft Action auf, verschachtelte Transaktion, `Rule::unique()->withoutTrashed()`
