<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Matching\AnimalMatch;

it('soft deletes an animal and returns 204', function () {
    $animal = Animal::factory()->create();

    $this->deleteJson("/api/animals/{$animal->id}")->assertNoContent();

    expect(Animal::find($animal->id))->toBeNull()
        ->and(Animal::withTrashed()->find($animal->id)->trashed())->toBeTrue();
});

it('returns 404 when deleting twice', function () {
    $animal = Animal::factory()->create();
    $animal->delete();

    $this->deleteJson("/api/animals/{$animal->id}")->assertNotFound();
});

it('ends the open placement so the enclosure frees up', function () {
    $enclosure = Enclosure::factory()->create(['capacity' => 1]);
    $animal = Animal::factory()->create();
    $placement = Placement::factory()->for($enclosure)->state(['animal_id' => $animal->id])->create();

    $this->deleteJson("/api/animals/{$animal->id}")->assertNoContent();

    expect($placement->fresh()->removed_at)->not->toBeNull()
        ->and($enclosure->occupiedCount())->toBe(0);
});

it('hides a deleted animal from list, detail and cards', function () {
    $kept = Animal::factory()->create();
    $deleted = Animal::factory()->create();
    $deleted->delete();

    $this->getJson('/api/animals')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $kept->id);
    $this->getJson("/api/animals/{$deleted->id}")->assertNotFound();
    $this->getJson('/api/animal-cards')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $kept->id);
});

it('hides a deleted animal from matching candidates and species counts', function () {
    $kept = Animal::factory()->dog()->create();
    Animal::factory()->dog()->create()->delete();
    actingAsAdopter();

    $this->getJson('/api/matching/candidates?species=dog')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $kept->id);
    $this->getJson('/api/matching/species')
        ->assertOk()
        ->assertJsonPath('data.0.species', 'dog')
        ->assertJsonPath('data.0.open_count', 1);
});

it('hides matches of a deleted animal from staff and adopter', function () {
    $adopter = actingAsAdopter();
    $new = AnimalMatch::factory()->for($adopter)->create();
    $confirmed = AnimalMatch::factory()->confirmed()->for($adopter)->create();
    $new->animal->delete();
    $confirmed->animal->delete();

    $this->getJson('/api/matching/matches/unseen')->assertOk()->assertJsonCount(0, 'data');
    $this->postJson("/api/matching/matches/{$confirmed->id}/seen")->assertNotFound();
    $this->postJson("/api/matching/matches/{$confirmed->id}/message", ['text' => 'Hallo'])->assertNotFound();

    actingAsStaff();
    $this->getJson('/api/matches')->assertOk()->assertJsonCount(0, 'data');
    $this->patchJson("/api/matches/{$new->id}", ['status' => 'confirmed'])->assertNotFound();
});

it('rejects a swipe on a deleted animal', function () {
    $animal = Animal::factory()->create();
    $animal->delete();
    actingAsAdopter();

    $this->postJson('/api/matching/swipes', ['animal_id' => $animal->id, 'decision' => 'like'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors('animal_id');
});
