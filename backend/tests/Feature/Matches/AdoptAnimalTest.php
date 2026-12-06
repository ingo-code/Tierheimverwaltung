<?php

use App\Domain\Animal\Animal;
use App\Domain\Animal\AnimalStatus;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\RejectionReason;

beforeEach(function () {
    $this->staff = actingAsStaff();
    $this->animal = Animal::factory()->create();
    $this->match = AnimalMatch::factory()->confirmed()->for($this->animal)->create();
});

it('marks the animal adopted and the triggering match adopted', function () {
    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $this->match->id])
        ->assertOk()
        ->assertJsonPath('data.id', $this->animal->id)
        ->assertJsonPath('data.status', 'adopted');

    expect($this->animal->fresh()->status)->toBe(AnimalStatus::Adopted)
        ->and($this->match->fresh())
        ->status->toBe(MatchStatus::Adopted)
        ->handled_by->toBe($this->staff->id);
});

it('rejects all other new matches of the animal with reason animal_adopted', function () {
    $others = AnimalMatch::factory()->count(2)->for($this->animal)->create();

    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $this->match->id])->assertOk();

    foreach ($others as $other) {
        expect($other->fresh())
            ->status->toBe(MatchStatus::Rejected)
            ->rejection_reason->toBe(RejectionReason::AnimalAdopted)
            ->handled_by->toBe($this->staff->id);
    }
});

it('also rejects confirmed matches of other adopters so no match screen shows an adopted animal', function () {
    $otherConfirmed = AnimalMatch::factory()->confirmed()->for($this->animal)->create();

    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $this->match->id])->assertOk();

    expect($otherConfirmed->fresh())
        ->status->toBe(MatchStatus::Rejected)
        ->rejection_reason->toBe(RejectionReason::AnimalAdopted);
});

it('leaves matches of other animals untouched', function () {
    $foreign = AnimalMatch::factory()->create();

    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $this->match->id])->assertOk();

    expect($foreign->fresh()->status)->toBe(MatchStatus::New);
});

it('requires a match of this animal that is new or confirmed', function () {
    $foreign = AnimalMatch::factory()->create();
    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $foreign->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['match_id']);

    $rejected = AnimalMatch::factory()->for($this->animal)->create(['status' => MatchStatus::Rejected]);
    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $rejected->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['match_id']);

    $this->postJson("/api/animals/{$this->animal->id}/adopt", [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['match_id']);

    expect($this->animal->fresh()->status)->toBe(AnimalStatus::InShelter);
});

it('refuses to adopt an animal twice', function () {
    $second = AnimalMatch::factory()->confirmed()->for($this->animal)->create();
    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $this->match->id])->assertOk();

    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $second->id])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['match_id' => 'Dieses Tier ist bereits vermittelt.']);

    expect($second->fresh()->status)->toBe(MatchStatus::Rejected);
});
