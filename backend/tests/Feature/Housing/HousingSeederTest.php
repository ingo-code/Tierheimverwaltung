<?php

use App\Domain\Housing\Area;
use Database\Seeders\HousingSeeder;

it('seeds three areas with three to four enclosures each', function () {
    $this->seed(HousingSeeder::class);

    $areas = Area::with('enclosures')->orderBy('name')->get();

    expect($areas->pluck('name')->all())->toBe(['Hundeauslauf', 'Katzenhaus', 'Quarantäne']);
    $areas->each(fn (Area $area) => expect($area->enclosures->count())->toBeBetween(3, 4));
});

it('can run twice without duplicates', function () {
    $this->seed(HousingSeeder::class);
    $this->seed(HousingSeeder::class);

    expect(Area::count())->toBe(3);
});
