<?php

use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\RejectionReason;
use App\Models\User;

beforeEach(function () {
    $this->staff = actingAsStaff();
    $this->match = AnimalMatch::factory()->create();
});

it('confirms a new match and records who handled it', function () {
    $this->patchJson("/api/matches/{$this->match->id}", ['status' => 'confirmed'])
        ->assertOk()
        ->assertJsonPath('data.status', 'confirmed')
        ->assertJsonPath('data.rejection_reason', null);

    $match = $this->match->fresh();
    expect($match->status)->toBe(MatchStatus::Confirmed)
        ->and($match->handled_by)->toBe($this->staff->id)
        ->and($match->handled_at)->not->toBeNull();
});

it('rejects a new match with reason declined', function () {
    $this->patchJson("/api/matches/{$this->match->id}", ['status' => 'rejected'])
        ->assertOk()
        ->assertJsonPath('data.status', 'rejected')
        ->assertJsonPath('data.rejection_reason', 'declined');

    expect($this->match->fresh()->rejection_reason)->toBe(RejectionReason::Declined);
});

it('refuses to handle a match that is not new with 422', function () {
    $this->patchJson("/api/matches/{$this->match->id}", ['status' => 'confirmed'])->assertOk();

    // Ein anderes Personalmitglied versucht, den schon bestätigten Match abzulehnen
    actingAsStaff(User::factory()->create());
    $this->patchJson("/api/matches/{$this->match->id}", ['status' => 'rejected'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['status']);

    expect($this->match->fresh())
        ->status->toBe(MatchStatus::Confirmed)
        ->handled_by->toBe($this->staff->id);
});

it('validates the target status', function () {
    foreach (['adopted', 'new', 'maybe', null] as $status) {
        $this->patchJson("/api/matches/{$this->match->id}", ['status' => $status])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['status']);
    }

    expect($this->match->fresh()->status)->toBe(MatchStatus::New);
});
