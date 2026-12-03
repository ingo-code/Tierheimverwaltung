# PHP-Erweiterung GD (Bildverarbeitung, seit TS-S4)

Tierfotos und Profilfotos werden beim Upload mit `intervention/image` (GD-Treiber) auf
max. 1200 px verkleinert und als WebP gespeichert. Dafür muss GD in PHP aktiv sein.

## Prüfen
```
php -r "var_dump(extension_loaded('gd'), gd_info()['WebP Support'] ?? null);"
```
Beides muss `true` sein.

## Aktivieren (Windows)
1. `php --ini` zeigt die geladene `php.ini`.
2. Dort `;extension=gd` → `extension=gd` (Semikolon entfernen).
3. Laravel-Server neu starten (`php artisan serve`), sonst läuft er mit der alten Konfiguration.

## Weitere einmalige Schritte
- `php artisan storage:link` – macht `storage/app/public` unter `/storage` öffentlich erreichbar
- `APP_URL=http://localhost:8000` in `backend/.env` – sonst zeigen Foto-URLs auf den falschen Port
