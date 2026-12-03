<?php

use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Laravel\Sanctum\PersonalAccessToken;

beforeEach(function () {
    $this->staff = User::factory()->create(['name' => 'Mara Pflege', 'email' => 'mara@tierheim.test', 'password' => 'geheim123']);
});

it('logs staff in and returns a token', function () {
    $response = $this->postJson('/api/staff/login', ['email' => 'mara@tierheim.test', 'password' => 'geheim123'])
        ->assertOk()
        ->assertJsonPath('data.user.name', 'Mara Pflege')
        ->assertJsonStructure(['data' => ['token', 'user' => ['id', 'name', 'email']]]);

    $token = PersonalAccessToken::findToken($response->json('data.token'));
    expect($token->tokenable->is($this->staff))->toBeTrue()
        ->and($token->abilities)->toBe(['staff']);
});

it('rejects wrong staff credentials with 422', function () {
    $this->postJson('/api/staff/login', ['email' => 'mara@tierheim.test', 'password' => 'falsch'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email' => 'Diese Zugangsdaten sind ungültig.']);

    $this->postJson('/api/staff/login', [])->assertUnprocessable()->assertJsonValidationErrors(['email', 'password']);
});

it('returns the logged in staff member', function () {
    $token = $this->staff->createToken('test', ['staff'])->plainTextToken;

    $this->withToken($token)->getJson('/api/staff/me')
        ->assertOk()
        ->assertJsonPath('data.email', 'mara@tierheim.test');
});

it('revokes the token on logout', function () {
    $token = $this->staff->createToken('test', ['staff'])->plainTextToken;

    $this->withToken($token)->postJson('/api/staff/logout')->assertNoContent();

    expect(PersonalAccessToken::count())->toBe(0);
});

it('creates a service token via artisan', function () {
    $exitCode = Artisan::call('staff:token', ['email' => 'mara@tierheim.test']);
    $plain = trim(collect(explode("\n", Artisan::output()))->last(fn ($line) => str_contains($line, '|')));

    expect($exitCode)->toBe(0)
        ->and(PersonalAccessToken::findToken($plain)?->abilities)->toBe(['staff']);
    expect(Artisan::call('staff:token', ['email' => 'unbekannt@tierheim.test']))->toBe(1);
});
