<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Shared\Species;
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
    expect(Enclosure::count())->toBe(15)
        ->and(Enclosure::all()->reject->isOccupied())->toHaveCount(5); // 15 Gehege − 10 Tiere
});

it('leaves already placed animals alone when run again', function () {
    $this->seed([HousingSeeder::class, AnimalSeeder::class, PlacementSeeder::class]);
    $this->seed(PlacementSeeder::class);

    expect(Placement::count())->toBe(10);
});
