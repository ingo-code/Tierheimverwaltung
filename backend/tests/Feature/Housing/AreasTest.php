<?php

use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use Illuminate\Support\Facades\DB;

it('lists areas with their enclosures', function () {
    $dogs = Area::factory()->create(['name' => 'Hundeauslauf']);
    $cats = Area::factory()->create(['name' => 'Katzenhaus']);
    Enclosure::factory()->for($dogs)->create(['code' => 'A2']);
    Enclosure::factory()->for($dogs)->create(['code' => 'A1']);
    Enclosure::factory()->for($cats)->create(['code' => 'B1']);

    $this->getJson('/api/areas')
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.name', 'Hundeauslauf')
        ->assertJsonPath('data.0.enclosures.0.code', 'A1')
        ->assertJsonPath('data.0.enclosures.1.code', 'A2')
        ->assertJsonPath('data.0.allowed_species', ['dog', 'cat'])
        ->assertJsonPath('data.1.name', 'Katzenhaus')
        ->assertJsonCount(1, 'data.1.enclosures');
});

it('includes the enclosure label and size', function () {
    $area = Area::factory()->create(['name' => 'Hundeauslauf']);
    Enclosure::factory()->for($area)->create(['code' => 'A3', 'size_m2' => 24]);

    $this->getJson('/api/areas')
        ->assertOk()
        ->assertJsonPath('data.0.enclosures.0', [
            'id' => Enclosure::first()->id,
            'code' => 'A3',
            'size_m2' => 24,
            'label' => 'A3 · Hundeauslauf',
        ]);
});

it('hides deleted enclosures', function () {
    $area = Area::factory()->create();
    Enclosure::factory()->for($area)->create(['code' => 'A1']);
    Enclosure::factory()->for($area)->create(['code' => 'A2'])->delete();

    $this->getJson('/api/areas')
        ->assertOk()
        ->assertJsonCount(1, 'data.0.enclosures')
        ->assertJsonPath('data.0.enclosures.0.code', 'A1');
});

it('loads enclosures without one query per area', function () {
    Area::factory()->count(5)->has(Enclosure::factory()->count(3))->create();

    DB::enableQueryLog();
    $this->getJson('/api/areas')->assertOk()->assertJsonCount(5, 'data');

    // 1 × Bereiche + 1 × alle Gehege – unabhängig von der Anzahl der Bereiche
    expect(DB::getQueryLog())->toHaveCount(2);
});
