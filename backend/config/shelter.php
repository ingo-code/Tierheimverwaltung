<?php

/*
| Einstellungen des Tierheims (TS-M4).
| mail:         Empfänger für „Nachricht senden“ (F30)
| frontend_url: Basis für Links in E-Mails (z. B. zurück zur Tierart-Auswahl, F35)
*/

return [
    'mail' => env('SHELTER_MAIL', 'tierheim@example.org'),
    'frontend_url' => rtrim(env('FRONTEND_URL', 'http://localhost:3000'), '/'),
    // Nur für den StaffSeeder (lokale Entwicklung); niemals einen festen Wert committen
    'demo_staff_password' => env('DEMO_STAFF_PASSWORD'),
];
