<?php

use App\Models\User;
use Database\Seeders\StaffSeeder;
use Illuminate\Support\Facades\Hash;

it('legt die Demo-Mitarbeiterin mit dem Passwort aus der Konfiguration an', function () {
    config(['shelter.demo_staff_password' => 'aus-der-env-123']);

    $this->seed(StaffSeeder::class);

    $staff = User::where('email', StaffSeeder::EMAIL)->sole();
    expect(Hash::check('aus-der-env-123', $staff->password))->toBeTrue();
});

it('vergibt ohne konfiguriertes Passwort ein zufälliges statt eines festen', function () {
    config(['shelter.demo_staff_password' => null]);

    $this->seed(StaffSeeder::class);

    $staff = User::where('email', StaffSeeder::EMAIL)->sole();
    expect(Hash::check('password', $staff->password))->toBeFalse();
});
