<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Eine Demo-Mitarbeiterin (F34: alle Mitarbeitenden haben dieselben Rechte). Nur für die Entwicklung.
 * Passwort kommt aus DEMO_STAFF_PASSWORD (.env); fehlt es, wird ein zufälliges vergeben und ausgegeben.
 */
class StaffSeeder extends Seeder
{
    public const EMAIL = 'mara@tierheim.test';

    public function run(): void
    {
        $password = config('shelter.demo_staff_password');

        if (blank($password)) {
            $password = Str::password(16);
            $this->command?->info('DEMO_STAFF_PASSWORD nicht gesetzt – zufälliges Passwort für '.self::EMAIL.': '.$password);
        }

        User::firstOrCreate(
            ['email' => self::EMAIL],
            ['name' => 'Mara Pflege', 'password' => $password, 'email_verified_at' => now(), 'approved_at' => now()],
        );
    }
}
