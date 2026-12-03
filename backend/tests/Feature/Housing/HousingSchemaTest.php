<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Shared\Species;
use Illuminate\Database\QueryException;

it('rejects duplicate enclosure codes', function () {
    Enclosure::factory()->create(['code' => 'A3']);

    expect(fn () => Enclosure::factory()->create(['code' => 'A3']))
        ->toThrow(QueryException::class);
});

it('rejects enclosures without an existing area', function () {
    expect(fn () => Enclosure::factory()->create(['area_id' => 999_999]))
        ->toThrow(QueryException::class);
});

it('rejects a capacity below 1', function () {
    expect(fn () => Enclosure::factory()->create(['capacity' => 0]))
        ->toThrow(QueryException::class);
});

it('relates areas and enclosures in both directions', function () {
    $area = Area::factory()->create(['name' => 'Katzenhaus']);
    $enclosure = Enclosure::factory()->for($area)->create(['code' => 'B1']);

    expect($area->enclosures->pluck('code')->all())->toBe(['B1'])
        ->and($enclosure->area->name)->toBe('Katzenhaus')
        ->and($enclosure->label()->full())->toBe('B1 · Katzenhaus');
});

it('allows only one open placement per animal', function () {
    $animal = Animal::factory()->create();
    Placement::factory()->state(['animal_id' => $animal->id])->create(['removed_at' => now()]);
    Placement::factory()->state(['animal_id' => $animal->id])->create(); // offen – erlaubt

    expect(fn () => Placement::factory()->state(['animal_id' => $animal->id])->create())
        ->toThrow(QueryException::class);
});

it('knows which species an area takes', function () {
    $quarantine = Area::factory()->create(['allowed_species' => [Species::Dog, Species::Cat]]);
    $dogsOnly = Area::factory()->create(['allowed_species' => [Species::Dog]]);

    expect($quarantine->fresh()->allows(Species::Cat))->toBeTrue()
        ->and($dogsOnly->fresh()->allows(Species::Dog))->toBeTrue()
        ->and($dogsOnly->fresh()->allows(Species::Cat))->toBeFalse()
        ->and($dogsOnly->fresh()->allowed_species->first())->toBe(Species::Dog);
});
