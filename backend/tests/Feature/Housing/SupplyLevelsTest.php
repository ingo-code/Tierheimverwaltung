<?php

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Housing\SupplyKind;
use App\Domain\Housing\SupplyReading;

beforeEach(function () {
    $this->travelTo('2026-12-09 08:00:00');
    $this->enclosure = Enclosure::factory()->create();
});

it('treats a new enclosure as full', function () {
    expect($this->enclosure->supplyLevel(SupplyKind::Water)->percent)->toBe(100)
        ->and($this->enclosure->supplyLevel(SupplyKind::Food)->percent)->toBe(100);
});

it('keeps the level of a free enclosure', function () {
    SupplyReading::factory()->for($this->enclosure)->create(['kind' => SupplyKind::Water, 'level' => 60]);
    $this->travelTo('2026-12-09 20:00:00');

    expect($this->enclosure->fresh()->supplyLevel(SupplyKind::Water)->percent)->toBe(60);
});

it('drains water and food while an animal lives there', function () {
    Placement::factory()->for($this->enclosure)->create(['placed_at' => now()]);
    $this->travelTo('2026-12-09 12:00:00'); // 4 h belegt

    $enclosure = $this->enclosure->fresh();
    expect($enclosure->supplyLevel(SupplyKind::Water)->percent)->toBe(80) // 100 − 4 × 5
        ->and($enclosure->supplyLevel(SupplyKind::Food)->percent)->toBe(88); // 100 − 4 × 3
});

it('starts from the latest reading of each kind', function () {
    SupplyReading::factory()->for($this->enclosure)->create(['kind' => SupplyKind::Water, 'level' => 30, 'measured_at' => now()->subHour()]);
    SupplyReading::factory()->for($this->enclosure)->create(['kind' => SupplyKind::Water, 'level' => 70, 'measured_at' => now()]);
    SupplyReading::factory()->for($this->enclosure)->create(['kind' => SupplyKind::Food, 'level' => 20, 'measured_at' => now()]);

    $enclosure = $this->enclosure->fresh();
    expect($enclosure->supplyLevel(SupplyKind::Water)->percent)->toBe(70)
        ->and($enclosure->supplyLevel(SupplyKind::Food)->isLow())->toBeTrue();
});
