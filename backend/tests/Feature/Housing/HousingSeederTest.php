<?php

use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use Database\Seeders\HousingSeeder;

it('seeds three areas with sized enclosures', function () {
    $this->seed(HousingSeeder::class);

    $areas = Area::with('enclosures')->orderBy('name')->get();

    expect($areas->pluck('name')->all())->toBe(['Hundeauslauf', 'Katzenhaus', 'Quarantäne']);
    expect($areas->map(fn (Area $area) => $area->enclosures->count())->all())->toBe([6, 6, 3]);
    $areas->flatMap->enclosures->each(fn ($enclosure) => expect($enclosure->size_m2)->toBeBetween(1, 999));
    expect($areas->map(fn (Area $area) => $area->allowed_species->map->value->all())->all())
        ->toBe([['dog'], ['cat'], ['dog', 'cat']]);
});

it('can run twice without duplicates', function () {
    $this->seed(HousingSeeder::class);
    $this->seed(HousingSeeder::class);

    expect(Area::count())->toBe(3)
        ->and(Enclosure::count())->toBe(15);
});
