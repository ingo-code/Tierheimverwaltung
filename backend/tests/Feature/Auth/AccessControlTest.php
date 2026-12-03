<?php

use App\Domain\Matching\Adopter;
use App\Models\User;

it('requires a token for staff routes', function () {
    foreach (['/api/animals', '/api/animal-cards', '/api/areas', '/api/staff/me'] as $route) {
        $this->getJson($route)->assertUnauthorized();
    }
    $this->postJson('/api/animals', [])->assertUnauthorized();
});

it('forbids adopter tokens on staff routes', function () {
    $token = Adopter::factory()->create()->createToken('test', ['adopter'])->plainTextToken;

    $this->withToken($token)->getJson('/api/animal-cards')->assertForbidden();
    $this->withToken($token)->getJson('/api/animals')->assertForbidden();
});

it('forbids staff tokens on adopter routes', function () {
    $token = User::factory()->create()->createToken('test', ['staff'])->plainTextToken;

    $this->withToken($token)->getJson('/api/adopter/me')->assertForbidden();
});
