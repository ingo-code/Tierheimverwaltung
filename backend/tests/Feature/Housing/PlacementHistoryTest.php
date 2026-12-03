<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;

beforeEach(function () {
    $area = Area::factory()->create(['name' => 'Hundeauslauf']);
    $this->a1 = Enclosure::factory()->for($area)->create(['code' => 'A1']);
    $this->a2 = Enclosure::factory()->for($area)->create(['code' => 'A2']);
    $this->animal = Animal::factory()->create();
});

it('lists the placement history newest first', function () {
    Placement::factory()->state(['animal_id' => $this->animal->id])->for($this->a1)
        ->create(['placed_at' => '2026-11-01 10:00', 'removed_at' => '2026-11-20 10:00', 'reason' => 'Aufnahme']);
    Placement::factory()->state(['animal_id' => $this->animal->id])->for($this->a2)
        ->create(['placed_at' => '2026-11-20 10:00', 'reason' => 'Mehr Platz']);

    $this->getJson("/api/animals/{$this->animal->id}/placements")
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.enclosure.label', 'A2 · Hundeauslauf')
        ->assertJsonPath('data.0.removed_at', null)
        ->assertJsonPath('data.0.reason', 'Mehr Platz')
        ->assertJsonPath('data.1.enclosure.code', 'A1')
        ->assertJsonPath('data.1.reason', 'Aufnahme');
});

it('exposes the current placement of an animal', function () {
    Placement::factory()->state(['animal_id' => $this->animal->id])->for($this->a1)->create(['removed_at' => now()]);
    $open = Placement::factory()->state(['animal_id' => $this->animal->id])->for($this->a2)->create();

    expect($this->animal->currentPlacement->is($open))->toBeTrue()
        ->and($this->animal->placements)->toHaveCount(2);
});

it('counts only open placements as occupied', function () {
    Placement::factory()->for($this->a1)->create();
    Placement::factory()->for($this->a1)->create();
    Placement::factory()->for($this->a1)->create(['removed_at' => now()]);

    expect($this->a1->occupiedCount())->toBe(2)
        ->and($this->a1->isFull())->toBe($this->a1->capacity <= 2);
});
