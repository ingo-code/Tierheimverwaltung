# Box- & Gehege-Management – Übersicht der Inkremente

Feature: `docs/features (was ich gerne hätte)/box managment.md`
Design: `docs/design/Gehäge/box_gehege_management.html` (+ `DESIGN.md`) – Basis, exakt umsetzen.
Baut auf: TS-S1 (Bereiche/Gehege), TS-S2 (Placements), TS-S4 (Fotos).
Nach jedem Inkrement: Freigabe-Stopp (CLAUDE.md 2.5).

## Entscheidungen (mit dir abgestimmt, 2026-12-09)

| # | Frage | Entscheidung |
|---|---|---|
| B1 | Belegung | **Genau 1 Tier pro Gehege** – Kapazität entfällt |
| B2 | Umstellung Daten | Seeder anpassen, Dev-DB mit `migrate:fresh --seed` neu aufbauen |
| B3 | Sensor-Simulation | Stand wird **aus der Zeit berechnet** (letztes Auffüllen + Verbrauch/h), kein Hintergrundprozess |
| B4 | Verbrauch | Wasser −5 %/h, Futter −3 %/h; ≤ 25 % = rot |
| B5 | Freie Gehege | verbrauchen **nichts** – nur Zeiten, in denen ein Tier drin war, zählen |
| B6 | Auffüllen | nur Button „Aufgefüllt“ → 100 % |
| B7 | Gehege löschen | **nur wenn frei**, sonst 422; belegt → Lösch-Button deaktiviert |
| B8 | Umschalter 2/4/6/8 | Seitengröße + Blättern; Zähler Belegt/Frei über **alle** Gehege |
| B9 | Größe m² | Pflichtfeld `size_m2` (1–999) |
| B10 | Tier zuweisen | beim **Gehege anlegen** (optional ein Tier ohne Gehege wählen) |
| B11 | Anlegen-Seite | eigene Seite `/boxes/new` – **Design lieferst du**, bis dahin Platzhalter |
| B12 | Top-Navigation | bestehende `TopNav` (Tierheimname · Tier · Mensch · Box), darunter Header aus dem Design |
| B13 | Gehegename | Feld = Code („G1“), Anzeige „Gehege G1“ |
| B14 | Tierauswahl | passt sich dem Bereich an (Liste aus Laravel) |
| B15 | Code nach Löschen | wieder verwendbar |
| B16 | Größe | 1–99 m² (ersetzt 1–999 aus B9) |
| B17 | Tier zuweisen (bestehendes Gehege) | Button „+ Tier“ im Kartenkopf → Dialog |
| B18 | Auswahl | nur Tiere ohne Gehege, passend zum Bereich |
| B19 | Herausnehmen/Umsetzen | später (Global) |
| B20 | Dialog-Design | Stil des Lösch-Dialogs (gemeinsamer `DialogShell`) |

## Inkremente

| Datei | Inhalt | Hängt ab von |
|---|---|---|
| `BX-1-ein-tier-pro-gehege.md` | Kapazität → 1 Tier, `size_m2`, Soft Delete, Seeder | S2 |
| `BX-2-fuellstaende.md` | Wasser/Futter: Berechnung + „Aufgefüllt“ | BX-1 |
| `BX-3-gehege-api.md` | `GET /api/enclosures` (Seiten + Zähler), `DELETE` | BX-1, BX-2 |
| `BX-4-box-seite.md` | Next.js-Seite `/boxes` nach Design | BX-3 |
| `BX-5-gehege-anlegen.md` | `/boxes/new` + `POST /api/enclosures` | BX-4, Design `neues_gehege_anlegen.html` |
| `BX-6-tier-zuweisen.md` | „+ Tier“ auf freien Gehegen | BX-5 |
