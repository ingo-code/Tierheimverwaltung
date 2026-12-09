<?php

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Domain\Health\Severity;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Matching\Swipe;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Support\Facades\DB;

it('returns public cards of the chosen species without enclosure or diagnosis', function () {
    $luna = Animal::factory()->cat()->create(['name' => 'Luna', 'breed' => 'Europäisch Kurzhaar', 'weight_kg' => 4]);
    Animal::factory()->dog()->create();
    $photo = AnimalPhoto::factory()->state(['animal_id' => $luna->id, 'is_primary' => true])->create();
    HealthCondition::factory()->state(['animal_id' => $luna->id, 'label' => 'Chronischer Katzenschnupfen', 'severity' => Severity::Acute])->create();
    Placement::factory()->for(Enclosure::factory()->create(['code' => 'B1']))->state(['animal_id' => $luna->id])->create();

    $response = $this->getJson('/api/matching/candidates?species=cat')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0', [
            'id' => $luna->id,
            'name' => 'Luna',
            'breed' => 'Europäisch Kurzhaar',
            'species' => 'cat',
            'photo_url' => $photo->url(),
            'health' => ['status' => 'ailment', 'label' => 'Besondere Pflege nötig'],
            'water_need' => ['label' => '0,200–0,240 l / Tag'],
        ]);

    expect($response->getContent())->not->toContain('B1')->not->toContain('Katzenschnupfen');
});

it('hides animals the adopter already swiped', function () {
    [$seen, $open] = Animal::factory()->dog()->count(2)->create();
    Swipe::factory()->state(['adopter_id' => $this->adopter->id, 'animal_id' => $seen->id])->create();

    $this->getJson('/api/matching/candidates?species=dog')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $open->id);
});

it('paginates candidates with a cursor', function () {
    Animal::factory()->dog()->count(25)->create();

    $first = $this->getJson('/api/matching/candidates?species=dog')->assertOk()->assertJsonCount(20, 'data');
    $this->getJson('/api/matching/candidates?species=dog&cursor='.$first->json('meta.next_cursor'))
        ->assertOk()
        ->assertJsonCount(5, 'data')
        ->assertJsonPath('meta.next_cursor', null);
});

it('requires a valid species', function () {
    $this->getJson('/api/matching/candidates')->assertUnprocessable()->assertJsonValidationErrors(['species']);
    $this->getJson('/api/matching/candidates?species=goat')->assertUnprocessable()->assertJsonValidationErrors(['species']);
});

it('keeps the number of queries constant', function () {
    $countQueriesFor = function (int $animals): int {
        DB::table('animals')->delete();
        foreach (Animal::factory()->dog()->count($animals)->create() as $animal) {
            AnimalPhoto::factory()->state(['animal_id' => $animal->id, 'is_primary' => true])->create();
            HealthCondition::factory()->state(['animal_id' => $animal->id])->create();
        }

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getJson('/api/matching/candidates?species=dog')->assertOk()->assertJsonCount($animals, 'data');
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();

        return $count;
    };

    expect($countQueriesFor(3))->toBe($countQueriesFor(20));
});

it('hides adopted animals', function () {
    Animal::factory()->dog()->adopted()->create();
    $open = Animal::factory()->dog()->create();

    $this->getJson('/api/matching/candidates?species=dog')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $open->id);
});
