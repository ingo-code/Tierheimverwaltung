<?php

use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Matching\Adopter;
use App\Models\User;

it('requires a token for staff routes', function () {
    foreach (['/api/animals', '/api/animal-cards', '/api/areas', '/api/staff/me'] as $route) {
        $this->getJson($route)->assertUnauthorized();
    }
    $this->postJson('/api/animals', [])->assertUnauthorized();
    $this->getJson('/api/animals/1')->assertUnauthorized();
    $this->patchJson('/api/animals/1', [])->assertUnauthorized();
    $this->deleteJson('/api/animals/1')->assertUnauthorized();
});

it('forbids adopter tokens on staff routes', function () {
    $token = Adopter::factory()->create()->createToken('test', ['adopter'])->plainTextToken;

    $this->withToken($token)->getJson('/api/animal-cards')->assertForbidden();
    $this->withToken($token)->getJson('/api/animals')->assertForbidden();
    $this->withToken($token)->deleteJson('/api/animals/1')->assertForbidden();
});

it('forbids staff tokens on adopter routes', function () {
    $token = User::factory()->create()->createToken('test', ['staff'])->plainTextToken;

    $this->withToken($token)->getJson('/api/adopter/me')->assertForbidden();
});

it('lets guests look at enclosures and animals without a token', function () {
    $enclosure = Enclosure::factory()->create();
    $dog = Animal::factory()->dog()->create();

    $this->getJson('/api/enclosures')->assertOk()->assertJsonPath('data.0.id', $enclosure->id);
    $this->getJson('/api/matching/species')->assertOk()->assertJsonPath('data.0.open_count', 1);
    $this->getJson('/api/matching/candidates?species=dog')->assertOk()->assertJsonPath('data.0.id', $dog->id);
});

it('treats an unknown token like a guest when looking at animals', function () {
    $this->withToken('999|veraltet')->getJson('/api/matching/species')->assertOk();
});

it('requires contact details to show interest', function () {
    $dog = Animal::factory()->dog()->create();

    $this->postJson('/api/matching/swipes', ['animal_id' => $dog->id, 'decision' => 'like'])->assertUnauthorized();
    $this->getJson('/api/matching/matches/unseen')->assertUnauthorized();
    $this->postJson('/api/enclosures', [])->assertUnauthorized();
});

it('forbids adopters to change enclosures or animals', function () {
    $enclosure = Enclosure::factory()->create();
    $token = Adopter::factory()->create()->createToken('test', ['adopter'])->plainTextToken;
    $this->withToken($token);

    $this->postJson('/api/enclosures', [])->assertForbidden();
    $this->deleteJson("/api/enclosures/{$enclosure->id}")->assertForbidden();
    $this->postJson("/api/enclosures/{$enclosure->id}/refills", ['kind' => 'water'])->assertForbidden();
    $this->getJson('/api/enclosures/form-options')->assertForbidden();
    $this->postJson('/api/animals', [])->assertForbidden();
    $this->postJson('/api/animals/1/placements', [])->assertForbidden();

    expect($enclosure->fresh())->not->toBeNull();
});
