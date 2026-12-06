<?php

use App\Domain\Animal\Animal;
use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Support\Facades\DB;

it('lists new matches with adopter and animal for staff', function () {
    $adopter = Adopter::factory()->create(['name' => 'Mia Berger', 'email' => 'mia@example.org']);
    $balu = Animal::factory()->dog()->create(['name' => 'Balu']);
    $photo = AnimalPhoto::factory()->state(['animal_id' => $balu->id, 'is_primary' => true])->create();
    $match = AnimalMatch::factory()->for($adopter)->for($balu)->create();

    $this->getJson('/api/matches?status=new')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $match->id)
        ->assertJsonPath('data.0.status', 'new')
        ->assertJsonPath('data.0.adopter.name', 'Mia Berger')
        ->assertJsonPath('data.0.adopter.email', 'mia@example.org')
        ->assertJsonPath('data.0.animal', [
            'id' => $balu->id,
            'name' => 'Balu',
            'species' => 'dog',
            'photo_url' => $photo->url(),
        ])
        ->assertJson(fn ($json) => $json->where('data.0.adopter.photo_url', fn (string $url) => str_contains($url, 'signature='))->etc());
});

it('filters matches by status', function () {
    $new = AnimalMatch::factory()->create();
    AnimalMatch::factory()->confirmed()->create();

    $this->getJson('/api/matches?status=new')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $new->id);

    $this->getJson('/api/matches')->assertOk()->assertJsonCount(2, 'data');
});

it('validates the status filter', function () {
    $this->getJson('/api/matches?status=maybe')
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['status']);
});

it('keeps the number of queries constant', function () {
    $countQueriesFor = function (int $matches): int {
        AnimalMatch::factory()->count($matches)->create();
        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getJson('/api/matches?status=new')->assertOk();
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();

        return $count;
    };

    expect($countQueriesFor(1))->toBe($countQueriesFor(5));
});
