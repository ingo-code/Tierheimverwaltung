<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Shared\Species;
use Illuminate\Support\Carbon;

beforeEach(function () {
    Carbon::setTestNow('2026-12-07 10:00:00');
});

it('updates only the sent fields', function () {
    $animal = Animal::factory()->dog()->create(['name' => 'Balu', 'breed' => 'Mischling', 'color' => 'braun']);

    $this->patchJson("/api/animals/{$animal->id}", ['name' => 'Baloo', 'color' => null])
        ->assertOk()
        ->assertJsonPath('data.name', 'Baloo')
        ->assertJsonPath('data.breed', 'Mischling')
        ->assertJsonPath('data.color', null);

    expect($animal->fresh())
        ->name->toBe('Baloo')
        ->breed->toBe('Mischling')
        ->color->toBeNull();
});

it('validates like creating an animal', function (array $payload, string $field) {
    $animal = Animal::factory()->create();

    $this->patchJson("/api/animals/{$animal->id}", $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors($field);
})->with([
    'leerer Name' => [['name' => ''], 'name'],
    'Name zu lang' => [['name' => str_repeat('a', 101)], 'name'],
    'falsches Geschlecht' => [['sex' => 'other'], 'sex'],
    'falsche Tierart' => [['species' => 'bird'], 'species'],
    'Geburt in der Zukunft' => [['birth_date' => '2026-12-08'], 'birth_date'],
]);

it('allows changing the species when the animal is not placed', function () {
    $animal = Animal::factory()->dog()->create();

    $this->patchJson("/api/animals/{$animal->id}", ['species' => 'cat'])
        ->assertOk()
        ->assertJsonPath('data.species', 'cat');
});

it('rejects changing the species when the animal is placed', function () {
    $area = Area::factory()->create(['allowed_species' => [Species::Dog]]);
    $enclosure = Enclosure::factory()->for($area)->create(['code' => 'A3']);
    $animal = Animal::factory()->dog()->create();
    Placement::factory()->for($enclosure)->state(['animal_id' => $animal->id])->create();

    $this->patchJson("/api/animals/{$animal->id}", ['species' => 'cat', 'name' => 'Neu'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('species');

    expect($animal->fresh())
        ->species->toBe(Species::Dog)
        ->name->not->toBe('Neu');
});

it('accepts the unchanged species for a placed animal', function () {
    $area = Area::factory()->create(['allowed_species' => [Species::Dog]]);
    $animal = Animal::factory()->dog()->create();
    Placement::factory()->for(Enclosure::factory()->for($area))->state(['animal_id' => $animal->id])->create();

    $this->patchJson("/api/animals/{$animal->id}", ['species' => 'dog', 'name' => 'Neu'])
        ->assertOk()
        ->assertJsonPath('data.name', 'Neu');
});

it('returns 404 for a deleted animal', function () {
    $animal = Animal::factory()->create();
    $animal->delete();

    $this->patchJson("/api/animals/{$animal->id}", ['name' => 'Neu'])->assertNotFound();
});
