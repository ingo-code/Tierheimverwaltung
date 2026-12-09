<?php

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Domain\Health\Severity;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Media\AnimalPhoto;
use App\Domain\Shared\Species;
use Illuminate\Support\Facades\DB;

function cardAnimal(Enclosure $enclosure, array $attributes = []): Animal
{
    $animal = Animal::factory()->create($attributes);
    Placement::factory()->for($enclosure)->state(['animal_id' => $animal->id])->create();

    return $animal;
}

beforeEach(function () {
    $this->dogArea = Area::factory()->create(['name' => 'Hundeauslauf', 'allowed_species' => [Species::Dog]]);
    $this->catArea = Area::factory()->create(['name' => 'Katzenhaus', 'allowed_species' => [Species::Cat]]);
    $this->a3 = Enclosure::factory()->for($this->dogArea)->create(['code' => 'A3']);
    $this->b1 = Enclosure::factory()->for($this->catArea)->create(['code' => 'B1']);
});

it('returns a card with photo, enclosure and health', function () {
    $balu = cardAnimal($this->a3, ['name' => 'Balu', 'breed' => 'Golden-Retriever-Mischling', 'species' => Species::Dog, 'weight_kg' => 30]);
    $photo = AnimalPhoto::factory()->state(['animal_id' => $balu->id, 'is_primary' => true, 'path' => 'animals/1/balu.webp'])->create();
    HealthCondition::factory()->state(['animal_id' => $balu->id, 'label' => 'Ohrmilben', 'severity' => Severity::Observation])->create();

    $this->getJson('/api/animal-cards')
        ->assertOk()
        ->assertExactJson([
            'data' => [[
                'id' => $balu->id,
                'name' => 'Balu',
                'breed' => 'Golden-Retriever-Mischling',
                'species' => 'dog',
                'photo_url' => $photo->url(),
                'enclosure' => ['code' => 'A3', 'area' => 'Hundeauslauf', 'label' => 'A3 · Hundeauslauf'],
                'health' => ['status' => 'ailment', 'label' => 'Ohrmilben', 'more_count' => 0],
                'water_need' => ['label' => '1,5–1,8 l / Tag'],
            ]],
            'links' => ['first' => null, 'last' => null, 'prev' => null, 'next' => null],
            'meta' => ['path' => url('/api/animal-cards'), 'per_page' => 20, 'next_cursor' => null, 'prev_cursor' => null],
        ]);
});

it('returns null photo and enclosure when missing', function () {
    Animal::factory()->create(['name' => 'Neu', 'weight_kg' => null]);

    $this->getJson('/api/animal-cards')
        ->assertOk()
        ->assertJsonPath('data.0.photo_url', null)
        ->assertJsonPath('data.0.enclosure', null)
        ->assertJsonPath('data.0.health', ['status' => 'healthy', 'label' => 'Gesund', 'more_count' => 0])
        ->assertJsonPath('data.0.water_need', ['label' => 'unbekannt']);
});

it('paginates 20 cards per page with a cursor', function () {
    Animal::factory()->count(25)->create();

    $first = $this->getJson('/api/animal-cards')->assertOk()->assertJsonCount(20, 'data');
    $cursor = $first->json('meta.next_cursor');
    expect($cursor)->not->toBeNull();

    $second = $this->getJson('/api/animal-cards?cursor='.$cursor)->assertOk()->assertJsonCount(5, 'data');

    $ids = [...$first->json('data.*.id'), ...$second->json('data.*.id')];
    expect($ids)->toBe(Animal::orderBy('id')->pluck('id')->all()); // stabil nach id, ohne Doppelte
    expect($second->json('meta.next_cursor'))->toBeNull();
});

it('filters by species and area', function () {
    cardAnimal($this->a3, ['name' => 'Hund', 'species' => Species::Dog]);
    cardAnimal($this->b1, ['name' => 'Katze', 'species' => Species::Cat]);

    $this->getJson('/api/animal-cards?species=cat')->assertOk()
        ->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Katze');

    $this->getJson("/api/animal-cards?area={$this->dogArea->id}")->assertOk()
        ->assertJsonCount(1, 'data')->assertJsonPath('data.0.name', 'Hund');
});

it('validates the filters', function () {
    $this->getJson('/api/animal-cards?species=goat&area=999999')
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['species', 'area']);
});

it('keeps the number of queries constant', function () {
    $countQueriesFor = function (int $animals): int {
        DB::table('animals')->delete();
        foreach (range(1, $animals) as $i) {
            $animal = cardAnimal(Enclosure::factory()->for($this->dogArea)->create()); // 1 Tier pro Gehege
            AnimalPhoto::factory()->state(['animal_id' => $animal->id, 'is_primary' => true])->create();
            HealthCondition::factory()->state(['animal_id' => $animal->id])->create();
        }

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getJson('/api/animal-cards')->assertOk()->assertJsonCount($animals, 'data');
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();

        return $count;
    };

    expect($countQueriesFor(3))->toBe($countQueriesFor(20));
});

it('hides adopted animals', function () {
    Animal::factory()->adopted()->create();
    $inShelter = Animal::factory()->create();

    $this->getJson('/api/animal-cards')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $inShelter->id);
});
