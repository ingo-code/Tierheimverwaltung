<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Media\AnimalPhoto;
use App\Domain\Shared\Species;

it('lists areas with the free animals each area takes', function () {
    $dogs = Area::factory()->create(['name' => 'Hundeauslauf', 'allowed_species' => [Species::Dog]]);
    $quarantine = Area::factory()->create(['name' => 'Quarantäne', 'allowed_species' => [Species::Dog, Species::Cat]]);

    $balu = Animal::factory()->dog()->create(['name' => 'Balu']);
    $photo = AnimalPhoto::factory()->state(['animal_id' => $balu->id, 'is_primary' => true])->create();
    $luna = Animal::factory()->cat()->create(['name' => 'Luna']);
    $placed = Animal::factory()->dog()->create(['name' => 'Placed']);
    Placement::factory()->for(Enclosure::factory()->for($dogs))->state(['animal_id' => $placed->id])->create();
    Animal::factory()->dog()->adopted()->create(['name' => 'Adopted']);
    Animal::factory()->dog()->create(['name' => 'Deleted'])->delete();

    $this->getJson('/api/enclosures/form-options')
        ->assertOk()
        ->assertJsonPath('data.size', ['min' => 1, 'max' => 99])
        ->assertJsonPath('data.low_threshold', 25)
        ->assertJsonPath('data.areas.0.id', $dogs->id)
        ->assertJsonPath('data.areas.0.name', 'Hundeauslauf')
        ->assertJsonPath('data.areas.0.placeable_animals', [
            ['id' => $balu->id, 'name' => 'Balu', 'species_label' => 'Hund', 'photo_url' => $photo->url()],
        ])
        ->assertJsonPath('data.areas.1.id', $quarantine->id)
        ->assertJsonPath('data.areas.1.placeable_animals.*.name', ['Balu', 'Luna']);
});
