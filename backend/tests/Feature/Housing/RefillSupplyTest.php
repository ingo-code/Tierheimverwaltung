<?php

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Housing\SupplyKind;

beforeEach(function () {
    $this->travelTo('2026-12-09 08:00:00');
    $this->enclosure = Enclosure::factory()->create();
    Placement::factory()->for($this->enclosure)->create(['placed_at' => now()]);
    $this->travelTo('2026-12-09 18:00:00'); // 10 h belegt → Wasser 50 %
});

function refill(Enclosure $enclosure, array $payload)
{
    return test()->postJson("/api/enclosures/{$enclosure->id}/refills", $payload);
}

it('refills water to 100 percent and returns 201', function () {
    expect($this->enclosure->supplyLevel(SupplyKind::Water)->percent)->toBe(50);

    refill($this->enclosure, ['kind' => 'water'])
        ->assertCreated()
        ->assertExactJson(['data' => [
            'kind' => 'water',
            'label' => 'Wasser',
            'percent' => 100,
            'is_low' => false,
            'measured_at' => '2026-12-09T18:00:00+00:00',
        ]]);

    $enclosure = $this->enclosure->fresh();
    expect($enclosure->supplyLevel(SupplyKind::Water)->percent)->toBe(100)
        ->and($enclosure->supplyLevel(SupplyKind::Food)->percent)->toBe(70); // Futter unverändert
});

it('validates the kind', function (array $payload) {
    refill($this->enclosure, $payload)->assertUnprocessable()->assertJsonValidationErrors(['kind']);
})->with([[[]], [['kind' => 'milk']]]);

it('returns 404 for a deleted enclosure', function () {
    $this->enclosure->delete();

    refill($this->enclosure, ['kind' => 'food'])->assertNotFound();
});
