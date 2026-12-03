<?php

use App\Domain\Animal\Animal;
use App\Domain\Animal\Species;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use Database\Seeders\AnimalSeeder;
use Database\Seeders\HousingSeeder;
use Database\Seeders\PlacementSeeder;

it('places every demo animal into an enclosure of its area', function () {
    $this->seed([HousingSeeder::class, AnimalSeeder::class, PlacementSeeder::class]);

    $animals = Animal::with('currentPlacement.enclosure.area')->get();

    expect($animals)->toHaveCount(10);
    $animals->each(function (Animal $animal) {
        $expectedArea = $animal->species === Species::Dog ? 'Hundeauslauf' : 'Katzenhaus';
        expect($animal->currentPlacement?->enclosure->area->name)->toBe($expectedArea);
    });
    Enclosure::all()->each(fn (Enclosure $e) => expect($e->occupiedCount())->toBeLessThanOrEqual($e->capacity));
});

it('leaves already placed animals alone when run again', function () {
    $this->seed([HousingSeeder::class, AnimalSeeder::class, PlacementSeeder::class]);
    $this->seed(PlacementSeeder::class);

    expect(Placement::count())->toBe(10);
});
