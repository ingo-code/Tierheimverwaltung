<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Housing\SupplyKind;
use App\Domain\Shared\Species;

beforeEach(function () {
    $this->travelTo('2026-12-09 10:00:00');
    $this->dogs = Area::factory()->create(['name' => 'Hundeauslauf', 'allowed_species' => [Species::Dog]]);
});

function createEnclosure(array $payload)
{
    return test()->postJson('/api/enclosures', $payload);
}

it('creates a free enclosure with full supplies and returns 201', function () {
    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20])
        ->assertCreated()
        ->assertJsonPath('data.name', 'Gehege G1')
        ->assertJsonPath('data.area', 'Hundeauslauf')
        ->assertJsonPath('data.size_m2', 20)
        ->assertJsonPath('data.occupied', false)
        ->assertJsonPath('data.water', ['percent' => 100, 'is_low' => false])
        ->assertJsonPath('data.food', ['percent' => 100, 'is_low' => false]);

    expect(Enclosure::firstWhere('code', 'G1')->area_id)->toBe($this->dogs->id);
});

it('stores the starting levels from the sliders', function () {
    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20, 'water_level' => 40, 'food_level' => 20])
        ->assertCreated()
        ->assertJsonPath('data.water', ['percent' => 40, 'is_low' => false])
        ->assertJsonPath('data.food', ['percent' => 20, 'is_low' => true]);
});

it('places the chosen animal into the new enclosure', function () {
    $balu = Animal::factory()->dog()->create(['name' => 'Balu']);

    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20, 'animal_id' => $balu->id])
        ->assertCreated()
        ->assertJsonPath('data.occupied', true)
        ->assertJsonPath('data.animal.name', 'Balu');

    expect($balu->fresh()->currentPlacement->enclosure->code)->toBe('G1')
        ->and($balu->fresh()->currentPlacement->reason)->toBe('Neues Gehege angelegt');
});

it('rejects an animal that already lives in an enclosure', function () {
    $balu = Animal::factory()->dog()->create();
    Placement::factory()->for(Enclosure::factory()->for($this->dogs))->state(['animal_id' => $balu->id])->create();

    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20, 'animal_id' => $balu->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['animal_id' => 'Dieses Tier hat bereits ein Gehege.']);

    expect(Enclosure::count())->toBe(1); // nur das Gehege aus der Placement-Factory
});

it('rejects an animal whose species the area does not take', function () {
    $luna = Animal::factory()->cat()->create();

    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20, 'animal_id' => $luna->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['animal_id' => 'Im Bereich Hundeauslauf sind nur Hunde erlaubt.']);

    expect(Enclosure::count())->toBe(0);
});

it('validates the fields', function (array $payload, array $errors) {
    createEnclosure([...['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20], ...$payload])
        ->assertUnprocessable()
        ->assertJsonValidationErrors($errors);
})->with([
    'ohne Code' => [['code' => ''], ['code']],
    'Code zu lang' => [['code' => str_repeat('X', 21)], ['code']],
    'ohne Größe' => [['size_m2' => null], ['size_m2']],
    'Größe 0' => [['size_m2' => 0], ['size_m2']],
    'Größe 100' => [['size_m2' => 100], ['size_m2']],
    'ohne Bereich' => [['area_id' => null], ['area_id']],
    'unbekannter Bereich' => [['area_id' => 999_999], ['area_id']],
    'Wasser über 100' => [['water_level' => 101], ['water_level']],
    'Futter negativ' => [['food_level' => -1], ['food_level']],
    'unbekanntes Tier' => [['animal_id' => 999_999], ['animal_id']],
]);

it('rejects a code that an active enclosure uses', function () {
    Enclosure::factory()->for($this->dogs)->create(['code' => 'G1']);

    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['code']);
});

it('reuses the code of a deleted enclosure', function () {
    Enclosure::factory()->for($this->dogs)->create(['code' => 'G1'])->delete();

    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20])->assertCreated();

    expect(Enclosure::withTrashed()->where('code', 'G1')->count())->toBe(2);
});

it('keeps supply levels as readings of the new enclosure', function () {
    createEnclosure(['area_id' => $this->dogs->id, 'code' => 'G1', 'size_m2' => 20, 'water_level' => 70])->assertCreated();

    $enclosure = Enclosure::firstWhere('code', 'G1');
    expect($enclosure->supplyReadings)->toHaveCount(2)
        ->and($enclosure->supplyLevel(SupplyKind::Water)->percent)->toBe(70);
});
