<?php

use App\Domain\Matching\Adopter;
use App\Models\User;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

function newAccount(array $overrides = []): array
{
    return array_merge([
        'first_name' => 'Jana',
        'last_name' => 'Sommer',
        'email' => 'Jana@Example.test',
        'password' => testPassword(),
        'password_confirmation' => testPassword(),
        'is_staff' => false,
    ], $overrides);
}

it('registers an interested person and logs them in', function () {
    $response = $this->postJson('/api/register', newAccount())
        ->assertCreated()
        ->assertJsonPath('data.role', 'adopter');

    $adopter = Adopter::sole();
    expect($adopter->name)->toBe('Jana Sommer')
        ->and($adopter->email)->toBe('jana@example.test')
        ->and(Hash::check(testPassword(), $adopter->password))->toBeTrue()
        ->and(PersonalAccessToken::findToken($response->json('data.token'))->abilities)->toBe(['adopter'])
        ->and(User::count())->toBe(0);
});

it('registers staff as pending: no token and no login before the approval', function () {
    $this->postJson('/api/register', newAccount(['is_staff' => true]))
        ->assertCreated()
        ->assertExactJson(['data' => ['role' => 'staff', 'token' => null]]);

    expect(User::sole()->isApproved())->toBeFalse()->and(Adopter::count())->toBe(0);

    foreach (['/api/login', '/api/staff/login'] as $route) {
        $this->postJson($route, ['email' => 'jana@example.test', 'password' => testPassword()])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['email' => 'wartet noch auf die Freigabe']);
    }
    // Ohne richtiges Passwort verrät die Antwort nichts über das Konto
    $this->postJson('/api/login', ['email' => 'jana@example.test', 'password' => 'falsch'])
        ->assertJsonValidationErrors(['email' => 'Diese Zugangsdaten sind ungültig.']);

    expect(Artisan::call('staff:token', ['email' => 'jana@example.test']))->toBe(1)
        ->and(PersonalAccessToken::count())->toBe(0);
});

it('cannot be tricked into an approved account', function () {
    $this->postJson('/api/register', newAccount(['is_staff' => true, 'approved_at' => now()->toIso8601String()]))->assertCreated();

    expect(User::sole()->isApproved())->toBeFalse();
});

it('turns a guest into an account and keeps the guest entry', function () {
    $guest = Adopter::factory()->guest()->create();
    $token = $guest->createToken('api', ['adopter'])->plainTextToken;

    $this->withToken($token)->postJson('/api/register', newAccount())->assertCreated();

    expect(Adopter::sole()->is($guest))->toBeTrue()
        ->and($guest->fresh()->name)->toBe('Jana Sommer')
        ->and($guest->fresh()->password)->not->toBeNull();
});

it('never changes an existing account when registering again', function () {
    $account = Adopter::factory()->create(['name' => 'Mia Berger']);
    $token = $account->createToken('api', ['adopter'])->plainTextToken;

    $this->withToken($token)->postJson('/api/register', newAccount())->assertCreated();

    expect($account->fresh()->name)->toBe('Mia Berger')->and(Adopter::count())->toBe(2);
});

it('explains missing and wrong input in german', function () {
    $this->postJson('/api/register', [])->assertUnprocessable()->assertJsonValidationErrors([
        'first_name' => 'Bitte gib deinen Vornamen an.',
        'last_name' => 'Bitte gib deinen Namen an.',
        'email' => 'Bitte gib deine E-Mail-Adresse an.',
        'password' => 'Bitte wähle ein Passwort.',
    ]);

    $this->postJson('/api/register', newAccount(['password' => 'kurz', 'password_confirmation' => 'anders']))
        ->assertJsonValidationErrors(['password' => ['Die Passwörter stimmen nicht überein.', 'Das Passwort braucht mindestens 10 Zeichen.']]);
});

it('allows every email only once across both kinds of accounts', function (string $model, bool $isStaff) {
    $model::factory()->create(['email' => 'jana@example.test']);

    $this->postJson('/api/register', newAccount(['is_staff' => $isStaff]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['email' => 'Für diese E-Mail-Adresse gibt es schon ein Konto.']);
})->with(['Personal' => [User::class], 'Interessent:in' => [Adopter::class]])->with([true, false]);

it('logs both kinds of accounts in through one login', function (string $model, string $role) {
    $account = $model::factory()->create(['email' => 'jana@example.test', 'password' => testPassword()]);

    $response = $this->postJson('/api/login', ['email' => 'JANA@example.test', 'password' => testPassword()])
        ->assertOk()
        ->assertJsonPath('data.role', $role);

    $token = PersonalAccessToken::findToken($response->json('data.token'));
    expect($token->tokenable->is($account))->toBeTrue()->and($token->abilities)->toBe([$role]);
})->with([[User::class, 'staff'], [Adopter::class, 'adopter']]);

it('rejects wrong credentials and limits the attempts', function () {
    foreach (range(1, 6) as $i) {
        $this->postJson('/api/login', ['email' => 'jana@example.test', 'password' => 'falsch'])
            ->assertJsonValidationErrors(['email' => 'Diese Zugangsdaten sind ungültig.']);
    }

    $this->postJson('/api/login', ['email' => 'jana@example.test', 'password' => 'falsch'])->assertTooManyRequests();
});

it('tells guests and accounts apart', function () {
    actingAsAdopter(Adopter::factory()->guest()->create());
    $this->getJson('/api/adopter/me')->assertJsonPath('data.has_account', false);

    actingAsAdopter();
    $this->getJson('/api/adopter/me')->assertJsonPath('data.has_account', true);
});
