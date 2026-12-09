<?php

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyKind;
use App\Domain\Housing\SupplyReading;
use Database\Seeders\HousingSeeder;
use Database\Seeders\SupplySeeder;

it('gives every enclosure water and food readings with some low levels', function () {
    $this->seed([HousingSeeder::class, SupplySeeder::class]);

    $levels = Enclosure::all()->flatMap(fn (Enclosure $e) => [
        $e->supplyLevel(SupplyKind::Water), $e->supplyLevel(SupplyKind::Food),
    ]);

    expect(SupplyReading::count())->toBe(Enclosure::count() * 2)
        ->and($levels->filter->isLow())->not->toBeEmpty()
        ->and($levels->reject->isLow())->not->toBeEmpty();
});

it('does not add readings when run again', function () {
    $this->seed([HousingSeeder::class, SupplySeeder::class]);
    $this->seed(SupplySeeder::class);

    expect(SupplyReading::count())->toBe(Enclosure::count() * 2);
});
