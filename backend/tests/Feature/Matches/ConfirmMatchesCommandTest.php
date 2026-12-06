<?php

use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Models\User;

it('confirms all new matches as the first staff member', function () {
    $staff = User::factory()->create(['email' => 'mara@tierheim.test']);
    $new = AnimalMatch::factory()->count(2)->create();
    $rejected = AnimalMatch::factory()->create(['status' => MatchStatus::Rejected]);

    $this->artisan('matches:confirm')
        ->expectsOutputToContain('2 Likes bestätigt')
        ->assertSuccessful();

    foreach ($new as $match) {
        expect($match->fresh())->status->toBe(MatchStatus::Confirmed)->handled_by->toBe($staff->id);
    }
    expect($rejected->fresh()->status)->toBe(MatchStatus::Rejected);
});

it('confirms only the given matches', function () {
    User::factory()->create();
    [$chosen, $other] = AnimalMatch::factory()->count(2)->create();

    $this->artisan('matches:confirm', ['id' => [$chosen->id]])->assertSuccessful();

    expect($chosen->fresh()->status)->toBe(MatchStatus::Confirmed)
        ->and($other->fresh()->status)->toBe(MatchStatus::New);
});

it('fails without a staff account', function () {
    AnimalMatch::factory()->create();

    $this->artisan('matches:confirm')->assertFailed();
});
