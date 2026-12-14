<?php

use App\Domain\Matching\Adopter;
use Illuminate\Support\Facades\Artisan;
use Laravel\Sanctum\PersonalAccessToken;

beforeEach(function () {
    $this->adopter = Adopter::factory()->create(['email' => 'jana@example.test', 'password' => testPassword()]);
});

it('logs an adopter in and returns a token', function () {
    $response = $this->postJson('/api/adopter/login', ['email' => 'jana@example.test', 'password' => testPassword()])
        ->assertOk()
        ->assertJsonPath('data.adopter.id', $this->adopter->id);

    expect(PersonalAccessToken::findToken($response->json('data.token'))->abilities)->toBe(['adopter']);
});

it('rejects wrong adopter credentials with 422', function () {
    $this->postJson('/api/adopter/login', ['email' => 'jana@example.test', 'password' => 'falsch'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email' => 'Diese Zugangsdaten sind ungültig.']);
});

it('does not log guests in, who have no password', function () {
    Adopter::factory()->guest()->create(['email' => 'gast@example.test']);

    $this->postJson('/api/adopter/login', ['email' => 'gast@example.test', 'password' => 'irgendwas'])->assertUnprocessable();
});

it('finds the account even if a guest used the same email first', function () {
    $this->adopter->delete();
    Adopter::factory()->guest()->create(['email' => 'mia@example.test']);
    $account = Adopter::factory()->create(['email' => 'mia@example.test', 'password' => testPassword()]);

    $this->postJson('/api/adopter/login', ['email' => 'mia@example.test', 'password' => testPassword()])
        ->assertOk()->assertJsonPath('data.adopter.id', $account->id);
});

it('returns the logged in adopter with a signed photo url', function () {
    actingAsAdopter($this->adopter);

    $url = $this->getJson('/api/adopter/me')->assertOk()->json('data.photo_url');

    expect($url)->toContain("/api/media/adopters/{$this->adopter->id}")->toContain('signature=');
});

it('revokes the token on logout', function () {
    $token = $this->adopter->createToken('test', ['adopter'])->plainTextToken;

    $this->withToken($token)->postJson('/api/adopter/logout')->assertNoContent();

    expect(PersonalAccessToken::count())->toBe(0);
});

it('throttles repeated login attempts', function () {
    foreach (range(1, 6) as $i) {
        $this->postJson('/api/adopter/login', ['email' => 'jana@example.test', 'password' => 'falsch'])->assertUnprocessable();
    }

    $this->postJson('/api/adopter/login', ['email' => 'jana@example.test', 'password' => testPassword()])->assertTooManyRequests();
});

it('creates a dev token for an adopter via artisan', function () {
    $adopter = Adopter::factory()->create(['email' => 'mia@example.org']);

    $exitCode = Artisan::call('adopter:token', ['email' => 'mia@example.org']);
    $plain = trim(collect(explode("\n", Artisan::output()))->last(fn ($line) => str_contains($line, '|')));

    $token = PersonalAccessToken::findToken($plain);
    expect($exitCode)->toBe(0)
        ->and($token?->abilities)->toBe(['adopter'])
        ->and($token?->tokenable->is($adopter))->toBeTrue();
    expect(Artisan::call('adopter:token', ['email' => 'unbekannt@example.org']))->toBe(1);
});
