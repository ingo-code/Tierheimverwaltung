<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Shared\Species;
use Illuminate\Support\Carbon;

beforeEach(function () {
    Carbon::setTestNow('2026-12-03 10:00:00');
    $area = Area::factory()->create(['name' => 'Hundeauslauf', 'allowed_species' => [Species::Dog]]);
    $this->a1 = Enclosure::factory()->for($area)->create(['code' => 'A1']);
    $this->a4 = Enclosure::factory()->for($area)->create(['code' => 'A4']);
    $this->animal = Animal::factory()->dog()->create();
});

function placeAnimal(Animal $animal, array $payload)
{
    return test()->postJson("/api/animals/{$animal->id}/placements", $payload);
}

it('places an animal into an enclosure and returns 201', function () {
    placeAnimal($this->animal, ['enclosure_id' => $this->a1->id, 'reason' => 'Aufnahme'])
        ->assertCreated()
        ->assertJsonPath('data.enclosure.label', 'A1 · Hundeauslauf')
        ->assertJsonPath('data.reason', 'Aufnahme')
        ->assertJsonPath('data.removed_at', null)
        ->assertJsonPath('data.placed_at', '2026-12-03T10:00:00+00:00');

    expect($this->animal->fresh()->currentPlacement->enclosure_id)->toBe($this->a1->id);
});

it('closes the previous placement when moving an animal', function () {
    placeAnimal($this->animal, ['enclosure_id' => $this->a1->id])->assertCreated();
    Carbon::setTestNow('2026-12-05 08:00:00');

    placeAnimal($this->animal, ['enclosure_id' => $this->a4->id, 'reason' => 'Ruhe'])->assertCreated();

    $history = Placement::where('animal_id', $this->animal->id)->orderBy('placed_at')->get();
    expect($history)->toHaveCount(2)
        ->and($history[0]->removed_at->toDateTimeString())->toBe('2026-12-05 08:00:00')
        ->and($history[1]->removed_at)->toBeNull()
        ->and($this->a1->isOccupied())->toBeFalse()
        ->and($this->a4->isOccupied())->toBeTrue();
});

it('rejects an occupied enclosure with 422', function () {
    Placement::factory()->for($this->a4)->create(); // A4 ist belegt

    placeAnimal($this->animal, ['enclosure_id' => $this->a4->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['enclosure_id' => 'Gehege A4 ist bereits belegt.']);

    expect($this->animal->fresh()->currentPlacement)->toBeNull();
});

it('rejects moving an animal into its current enclosure with 422', function () {
    placeAnimal($this->animal, ['enclosure_id' => $this->a1->id])->assertCreated();

    placeAnimal($this->animal, ['enclosure_id' => $this->a1->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['enclosure_id' => 'Das Tier ist bereits in Gehege A1.']);

    expect(Placement::count())->toBe(1);
});

it('validates enclosure_id and reason', function () {
    placeAnimal($this->animal, [])->assertUnprocessable()->assertJsonValidationErrors(['enclosure_id']);
    placeAnimal($this->animal, ['enclosure_id' => 999_999])->assertUnprocessable()->assertJsonValidationErrors(['enclosure_id']);
    placeAnimal($this->animal, ['enclosure_id' => $this->a1->id, 'reason' => str_repeat('x', 256)])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['reason']);
});

it('rejects a deleted enclosure', function () {
    $this->a4->delete();

    placeAnimal($this->animal, ['enclosure_id' => $this->a4->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['enclosure_id']);
});

it('returns 404 for an unknown animal', function () {
    $this->postJson('/api/animals/999999/placements', ['enclosure_id' => $this->a1->id])
        ->assertNotFound();
});

it('rejects an animal whose species the area does not take', function () {
    $cat = Animal::factory()->cat()->create();

    placeAnimal($cat, ['enclosure_id' => $this->a1->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['enclosure_id' => 'Im Bereich Hundeauslauf sind nur Hunde erlaubt.']);

    expect($cat->fresh()->currentPlacement)->toBeNull();
});
