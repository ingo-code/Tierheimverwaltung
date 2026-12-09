<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Housing\SupplyKind;
use App\Domain\Housing\SupplyReading;
use App\Domain\Media\AnimalPhoto;
use App\Domain\Shared\Species;
use Illuminate\Support\Facades\DB;

beforeEach(function () {
    $this->travelTo('2026-12-09 08:00:00');
    $this->dogs = Area::factory()->create(['name' => 'Hundeauslauf']);
    $this->cats = Area::factory()->create(['name' => 'Katzenhaus']);
});

function occupy(Enclosure $enclosure, array $animal = []): Animal
{
    $animal = Animal::factory()->create($animal);
    Placement::factory()->for($enclosure)->state(['animal_id' => $animal->id])->create(['placed_at' => now()]);

    return $animal;
}

it('lists an occupied enclosure with animal, photo and supplies', function () {
    $a3 = Enclosure::factory()->for($this->dogs)->create(['code' => 'A3', 'size_m2' => 24]);
    $balu = occupy($a3, ['name' => 'Balu', 'species' => Species::Dog]);
    $photo = AnimalPhoto::factory()->state(['animal_id' => $balu->id, 'is_primary' => true])->create();
    SupplyReading::factory()->for($a3)->create(['kind' => SupplyKind::Water, 'level' => 30]);
    $this->travelTo('2026-12-09 10:00:00'); // 2 h belegt

    $this->getJson('/api/enclosures')
        ->assertOk()
        ->assertExactJsonStructure(['data', 'links', 'meta'])
        ->assertJsonPath('data.0', [
            'id' => $a3->id,
            'code' => 'A3',
            'name' => 'Gehege A3',
            'area_id' => $this->dogs->id,
            'area' => 'Hundeauslauf',
            'size_m2' => 24,
            'occupied' => true,
            'animal' => ['id' => $balu->id, 'name' => 'Balu', 'species_label' => 'Hund', 'photo_url' => $photo->url()],
            'water' => ['percent' => 20, 'is_low' => true],   // 30 − 2 × 5
            'food' => ['percent' => 94, 'is_low' => false],   // 100 − 2 × 3
        ]);
});

it('shows a free enclosure without animal', function () {
    Enclosure::factory()->for($this->cats)->create(['code' => 'B5']);

    $this->getJson('/api/enclosures')
        ->assertOk()
        ->assertJsonPath('data.0.occupied', false)
        ->assertJsonPath('data.0.animal', null)
        ->assertJsonPath('data.0.water', ['percent' => 100, 'is_low' => false]);
});

it('sorts by area and code, pages with 6 by default and counts all enclosures', function () {
    foreach (['B2', 'B1', 'A2', 'A1'] as $code) {
        Enclosure::factory()->for(str_starts_with($code, 'A') ? $this->dogs : $this->cats)->create(['code' => $code]);
    }
    foreach (range(1, 4) as $i) {
        Enclosure::factory()->for($this->cats)->create(['code' => "C{$i}"]);
    }
    occupy(Enclosure::firstWhere('code', 'A1'));
    occupy(Enclosure::firstWhere('code', 'C4')); // liegt auf Seite 2, zählt trotzdem

    $this->getJson('/api/enclosures')
        ->assertOk()
        ->assertJsonCount(6, 'data')
        ->assertJsonPath('data.*.code', ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'])
        ->assertJsonPath('meta.per_page', 6)
        ->assertJsonPath('meta.last_page', 2)
        ->assertJsonPath('meta.summary', ['occupied' => 2, 'free' => 6])
        ->assertJsonPath('meta.page_sizes', [2, 4, 6, 8]);

    $this->getJson('/api/enclosures?per_page=2&page=4')
        ->assertOk()
        ->assertJsonPath('data.*.code', ['C3', 'C4']);
});

it('hides deleted enclosures', function () {
    Enclosure::factory()->for($this->dogs)->create(['code' => 'A1']);
    Enclosure::factory()->for($this->dogs)->create(['code' => 'A2'])->delete();

    $this->getJson('/api/enclosures')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('meta.summary', ['occupied' => 0, 'free' => 1]);
});

it('accepts only page sizes 2, 4, 6 and 8', function (string $query) {
    $this->getJson("/api/enclosures?{$query}")->assertUnprocessable();
})->with(['per_page=5', 'per_page=100', 'page=0']);

it('keeps the number of queries constant', function () {
    $countQueriesFor = function (int $enclosures): int {
        Placement::query()->delete(); // erst die Aufenthalte, dann die Gehege (Fremdschlüssel)
        Enclosure::query()->forceDelete();
        foreach (range(1, $enclosures) as $i) {
            $enclosure = Enclosure::factory()->for($this->dogs)->create();
            $animal = occupy($enclosure);
            AnimalPhoto::factory()->state(['animal_id' => $animal->id, 'is_primary' => true])->create();
            SupplyReading::factory()->for($enclosure)->count(2)->create();
        }

        DB::flushQueryLog();
        DB::enableQueryLog();
        $this->getJson('/api/enclosures?per_page=8')->assertOk()->assertJsonCount($enclosures, 'data');
        $count = count(DB::getQueryLog());
        DB::disableQueryLog();

        return $count;
    };

    expect($countQueriesFor(2))->toBe($countQueriesFor(8));
});
