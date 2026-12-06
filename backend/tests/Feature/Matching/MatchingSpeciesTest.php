<?php

use App\Domain\Animal\Animal;
use App\Domain\Matching\Swipe;

it('lists species with the number of animals not yet swiped', function () {
    $dogs = Animal::factory()->dog()->count(3)->create();
    Animal::factory()->cat()->count(2)->create();
    Swipe::factory()->state(['adopter_id' => $this->adopter->id, 'animal_id' => $dogs[0]->id])->create();
    Swipe::factory()->state(['animal_id' => $dogs[1]->id])->create(); // andere Person zählt nicht

    $this->getJson('/api/matching/species')
        ->assertOk()
        ->assertExactJson(['data' => [
            ['species' => 'dog', 'label' => 'Hunde', 'open_count' => 2],
            ['species' => 'cat', 'label' => 'Katzen', 'open_count' => 2],
        ]]);
});

it('does not count adopted animals', function () {
    Animal::factory()->dog()->adopted()->count(2)->create();
    Animal::factory()->dog()->create();

    $this->getJson('/api/matching/species')
        ->assertOk()
        ->assertJsonPath('data.0.species', 'dog')
        ->assertJsonPath('data.0.open_count', 1);
});
