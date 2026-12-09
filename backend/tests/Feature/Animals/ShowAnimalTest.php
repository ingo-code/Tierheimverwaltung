<?php

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Domain\Health\Severity;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Media\AnimalPhoto;
use App\Domain\Shared\Species;
use Illuminate\Support\Carbon;

beforeEach(function () {
    Carbon::setTestNow('2026-12-07 10:00:00');
});

it('shows an animal with master data', function () {
    $luna = Animal::factory()->cat()->create([
        'name' => 'Luna',
        'breed' => 'Europäisch Kurzhaar',
        'sex' => 'female',
        'color' => 'getigert',
        'birth_date' => '2023-12-07',
        'birth_date_estimated' => true,
    ]);

    $this->getJson("/api/animals/{$luna->id}")
        ->assertOk()
        ->assertJsonPath('data.id', $luna->id)
        ->assertJsonPath('data.name', 'Luna')
        ->assertJsonPath('data.species', 'cat')
        ->assertJsonPath('data.species_label', 'Katze')
        ->assertJsonPath('data.breed', 'Europäisch Kurzhaar')
        ->assertJsonPath('data.sex_label', 'weiblich')
        ->assertJsonPath('data.color', 'getigert')
        ->assertJsonPath('data.age_label', 'ca. 3 Jahre')
        ->assertJsonPath('data.status', 'in_shelter');
});

it('includes current enclosure, health and photos', function () {
    $area = Area::factory()->create(['name' => 'Hundeauslauf', 'allowed_species' => [Species::Dog]]);
    $a3 = Enclosure::factory()->for($area)->create(['code' => 'A3']);
    $balu = Animal::factory()->dog()->create(['name' => 'Balu']);
    Placement::factory()->for($a3)->state(['animal_id' => $balu->id])->create();
    $condition = HealthCondition::factory()->state([
        'animal_id' => $balu->id, 'label' => 'Ohrmilben', 'severity' => Severity::Observation,
    ])->create();
    HealthCondition::factory()->state(['animal_id' => $balu->id, 'resolved_at' => now()])->create(); // erledigt → nicht anzeigen
    $photo = AnimalPhoto::factory()->state(['animal_id' => $balu->id, 'is_primary' => true])->create();

    $response = $this->getJson("/api/animals/{$balu->id}")->assertOk();

    $response
        ->assertJsonPath('data.enclosure', ['code' => 'A3', 'area' => 'Hundeauslauf', 'label' => 'A3 · Hundeauslauf'])
        ->assertJsonPath('data.health.status', 'ailment')
        ->assertJsonPath('data.health.label', 'Ohrmilben')
        ->assertJsonCount(1, 'data.health.conditions')
        ->assertJsonPath('data.health.conditions.0.id', $condition->id)
        ->assertJsonCount(1, 'data.photos')
        ->assertJsonPath('data.photos.0.url', $photo->url())
        ->assertJsonPath('data.photos.0.is_primary', true);
});

it('returns null enclosure and empty lists when nothing is recorded', function () {
    $animal = Animal::factory()->create();

    $this->getJson("/api/animals/{$animal->id}")
        ->assertOk()
        ->assertJsonPath('data.enclosure', null)
        ->assertJsonPath('data.health.status', 'healthy')
        ->assertJsonPath('data.health.conditions', [])
        ->assertJsonPath('data.photos', []);
});

it('keeps the animal list free of detail fields', function () {
    Animal::factory()->create();

    $this->getJson('/api/animals')
        ->assertOk()
        ->assertJsonMissingPath('data.0.enclosure')
        ->assertJsonMissingPath('data.0.health')
        ->assertJsonMissingPath('data.0.photos')
        ->assertJsonMissingPath('data.0.water_need');
});

it('returns 404 for an unknown animal', function () {
    $this->getJson('/api/animals/999999')->assertNotFound();
});

it('includes the water need calculated from the weight', function () {
    $balu = Animal::factory()->dog()->create(['weight_kg' => 30]);
    $luna = Animal::factory()->cat()->create(['weight_kg' => null]);

    $this->getJson("/api/animals/{$balu->id}")->assertJsonPath('data.water_need.label', '1,5–1,8 l / Tag');
    $this->getJson("/api/animals/{$luna->id}")->assertJsonPath('data.water_need.label', 'unbekannt');
});
