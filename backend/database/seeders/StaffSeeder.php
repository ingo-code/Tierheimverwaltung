<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

/** Eine Demo-Mitarbeiterin (F34: alle Mitarbeitenden haben dieselben Rechte). Nur für die Entwicklung. */
class StaffSeeder extends Seeder
{
    public const EMAIL = 'mara@tierheim.test';

    public const PASSWORD = 'password'; // Demo-Zugang, nur lokal

    public function run(): void
    {
        User::firstOrCreate(
            ['email' => self::EMAIL],
            ['name' => 'Mara Pflege', 'password' => self::PASSWORD, 'email_verified_at' => now()],
        );
    }
}
