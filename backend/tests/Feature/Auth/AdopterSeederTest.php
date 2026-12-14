<?php

use App\Domain\Matching\Adopter;
use Database\Seeders\AdopterSeeder;
use Illuminate\Support\Facades\Storage;

beforeEach(fn () => Storage::fake(Adopter::PHOTO_DISK));

it('legt eine Demo-Interessentin mit Profilfoto an', function () {
    $this->seed(AdopterSeeder::class);

    $adopter = Adopter::where('email', AdopterSeeder::EMAIL)->sole();
    Storage::disk(Adopter::PHOTO_DISK)->assertExists($adopter->photo_path);
});

it('lässt ein vorhandenes Konto beim erneuten Seeden unverändert', function () {
    $this->seed(AdopterSeeder::class);
    $before = Adopter::sole()->getAttributes();

    $this->seed(AdopterSeeder::class);

    expect(Adopter::sole()->getAttributes())->toBe($before)
        ->and(Storage::disk(Adopter::PHOTO_DISK)->allFiles())->toHaveCount(1);
});
