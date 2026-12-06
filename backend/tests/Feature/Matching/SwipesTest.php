<?php

use App\Domain\Animal\Animal;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\Swipe;
use Illuminate\Database\UniqueConstraintViolationException;

beforeEach(fn () => $this->animal = Animal::factory()->dog()->create());

it('records a pass without a match', function () {
    $this->postJson('/api/matching/swipes', ['animal_id' => $this->animal->id, 'decision' => 'pass'])
        ->assertCreated()
        ->assertJsonPath('data.decision', 'pass')
        ->assertJsonPath('data.matched', false);

    expect(Swipe::sole()->adopter_id)->toBe($this->adopter->id)
        ->and(AnimalMatch::count())->toBe(0);
});

it('records a like and creates a new match', function () {
    $this->postJson('/api/matching/swipes', ['animal_id' => $this->animal->id, 'decision' => 'like'])
        ->assertCreated()
        ->assertJsonPath('data.decision', 'like')
        ->assertJsonPath('data.matched', true);

    $match = AnimalMatch::sole();
    expect($match->status)->toBe(MatchStatus::New)
        ->and($match->swipe_id)->toBe(Swipe::sole()->id)
        ->and($match->adopter_id)->toBe($this->adopter->id)
        ->and($match->animal_id)->toBe($this->animal->id);
});

it('rejects a second swipe on the same animal with 409', function () {
    $this->postJson('/api/matching/swipes', ['animal_id' => $this->animal->id, 'decision' => 'pass'])->assertCreated();

    $this->postJson('/api/matching/swipes', ['animal_id' => $this->animal->id, 'decision' => 'like'])
        ->assertConflict()
        ->assertJsonPath('message', 'Für dieses Tier hast du dich bereits entschieden.');

    expect(Swipe::count())->toBe(1)->and(AnimalMatch::count())->toBe(0);
});

it('validates animal and decision', function () {
    $this->postJson('/api/matching/swipes', ['animal_id' => 999999, 'decision' => 'maybe'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['animal_id', 'decision']);
});

it('allows only one swipe per adopter and animal in the database', function () {
    $attributes = ['adopter_id' => $this->adopter->id, 'animal_id' => $this->animal->id];
    Swipe::factory()->state($attributes)->create();

    expect(fn () => Swipe::factory()->state($attributes)->create())->toThrow(UniqueConstraintViolationException::class);
});

it('answers 410 when swiping an adopted animal', function () {
    $adopted = Animal::factory()->adopted()->create();

    $this->postJson('/api/matching/swipes', ['animal_id' => $adopted->id, 'decision' => 'like'])
        ->assertGone()
        ->assertJsonPath('message', 'Dieses Tier hat bereits ein neues Zuhause gefunden.');

    expect(Swipe::count())->toBe(0)->and(AnimalMatch::count())->toBe(0);
});
