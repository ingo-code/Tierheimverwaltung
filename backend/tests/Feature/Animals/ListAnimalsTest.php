<?php

use App\Domain\Animal\Animal;
use Illuminate\Support\Carbon;

it('lists animals newest first', function () {
    Carbon::setTestNow('2026-12-01 10:00:00');
    Animal::factory()->create(['name' => 'Alt']);
    Carbon::setTestNow('2026-12-02 10:00:00');
    Animal::factory()->create(['name' => 'Mittel']);
    Carbon::setTestNow('2026-12-03 10:00:00');
    Animal::factory()->create(['name' => 'Neu']);

    $this->getJson('/api/animals')
        ->assertOk()
        ->assertJsonPath('data.0.name', 'Neu')
        ->assertJsonPath('data.1.name', 'Mittel')
        ->assertJsonPath('data.2.name', 'Alt');
});

it('paginates 20 animals per page with meta and links', function () {
    Animal::factory()->count(25)->create();

    $this->getJson('/api/animals')
        ->assertOk()
        ->assertJsonCount(20, 'data')
        ->assertJsonPath('meta.current_page', 1)
        ->assertJsonPath('meta.per_page', 20)
        ->assertJsonPath('meta.total', 25)
        ->assertJsonPath('meta.last_page', 2)
        ->assertJsonStructure(['links' => ['first', 'last', 'prev', 'next']]);

    $this->getJson('/api/animals?page=2')
        ->assertOk()
        ->assertJsonCount(5, 'data');
});

it('includes the age label computed by the backend', function () {
    Carbon::setTestNow('2026-12-03 10:00:00');
    Animal::factory()->cat()->create(['birth_date' => '2026-07-03', 'birth_date_estimated' => false]);

    $this->getJson('/api/animals')
        ->assertOk()
        ->assertJsonPath('data.0.age_label', '5 Monate')
        ->assertJsonPath('data.0.species_label', 'Katze');
});
