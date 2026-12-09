<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Shared\Species;
use Illuminate\Database\QueryException;

it('rejects duplicate codes among active enclosures', function () {
    Enclosure::factory()->create(['code' => 'A3']);

    expect(fn () => Enclosure::factory()->create(['code' => 'A3']))
        ->toThrow(QueryException::class);
});

it('allows reusing the code of a deleted enclosure', function () {
    Enclosure::factory()->create(['code' => 'A3'])->delete();

    expect(Enclosure::factory()->create(['code' => 'A3'])->exists)->toBeTrue();
});

it('rejects enclosures without an existing area', function () {
    expect(fn () => Enclosure::factory()->create(['area_id' => 999_999]))
        ->toThrow(QueryException::class);
});

it('rejects a size outside 1–99 m²', function (int $size) {
    expect(fn () => Enclosure::factory()->create(['size_m2' => $size]))
        ->toThrow(QueryException::class);
})->with([0, 100]);

it('allows only one open placement per enclosure', function () {
    $enclosure = Enclosure::factory()->create();
    Placement::factory()->for($enclosure)->create(['removed_at' => now()]);
    Placement::factory()->for($enclosure)->create(); // offen – erlaubt

    expect(fn () => Placement::factory()->for($enclosure)->create())
        ->toThrow(QueryException::class);
});

it('soft deletes an enclosure and keeps its placement history readable', function () {
    $enclosure = Enclosure::factory()->create(['code' => 'A9']);
    $placement = Placement::factory()->for($enclosure)->create(['removed_at' => now()]);

    $enclosure->delete();

    expect(Enclosure::find($enclosure->id))->toBeNull()
        ->and(Enclosure::withTrashed()->find($enclosure->id))->not->toBeNull()
        ->and($placement->fresh()->enclosure->code)->toBe('A9');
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
