<?php

use App\Models\User;
use Database\Seeders\StaffSeeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

it('legt die Demo-Mitarbeiterin mit dem Passwort aus der Konfiguration an', function () {
    $configured = Str::random(16); // zur Laufzeit erzeugt, damit kein fester Wert im Repo steht
    config(['shelter.demo_staff_password' => $configured]);

    $this->seed(StaffSeeder::class);

    $staff = User::where('email', StaffSeeder::EMAIL)->sole();
    expect(Hash::check($configured, $staff->password))->toBeTrue();
});

it('vergibt ohne konfiguriertes Passwort ein zufälliges statt eines festen', function () {
    config(['shelter.demo_staff_password' => null]);

    $this->seed(StaffSeeder::class);

    $staff = User::where('email', StaffSeeder::EMAIL)->sole();
    expect(Hash::check('password', $staff->password))->toBeFalse();
});
