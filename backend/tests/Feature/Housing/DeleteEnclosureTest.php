<?php

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;

it('soft deletes a free enclosure and returns 204', function () {
    $enclosure = Enclosure::factory()->create();
    Placement::factory()->for($enclosure)->create(['removed_at' => now()]); // früher belegt

    $this->deleteJson("/api/enclosures/{$enclosure->id}")->assertNoContent();

    expect(Enclosure::find($enclosure->id))->toBeNull()
        ->and(Enclosure::withTrashed()->find($enclosure->id))->not->toBeNull();
});

it('rejects deleting an occupied enclosure with 422', function () {
    $enclosure = Enclosure::factory()->create(['code' => 'A3']);
    Placement::factory()->for($enclosure)->create();

    $this->deleteJson("/api/enclosures/{$enclosure->id}")
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['enclosure' => 'Gehege A3 ist belegt – Tier zuerst umsetzen.']);

    expect(Enclosure::find($enclosure->id))->not->toBeNull();
});

it('returns 404 when deleting twice', function () {
    $enclosure = Enclosure::factory()->create();
    $enclosure->delete();

    $this->deleteJson("/api/enclosures/{$enclosure->id}")->assertNotFound();
});
