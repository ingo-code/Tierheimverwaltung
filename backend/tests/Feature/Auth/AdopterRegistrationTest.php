<?php

use App\Domain\Matching\Adopter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\PersonalAccessToken;

beforeEach(fn () => Storage::fake('local'));

function validRegistration(array $overrides = []): array
{
    return array_merge([
        'name' => 'Jana Sommer',
        'email' => 'jana@example.test',
        'password' => 'sicher12345',
        'password_confirmation' => 'sicher12345',
        'photo' => UploadedFile::fake()->image('jana.jpg', 1600, 1600),
    ], $overrides);
}

it('registers an adopter with photo and returns 201 with a token', function () {
    $response = $this->postJson('/api/adopter/register', validRegistration())
        ->assertCreated()
        ->assertJsonPath('data.adopter.name', 'Jana Sommer')
        ->assertJsonPath('data.adopter.email', 'jana@example.test')
        ->assertJsonMissingPath('data.adopter.password');

    $adopter = Adopter::sole();
    expect(Hash::check('sicher12345', $adopter->password))->toBeTrue()
        ->and(PersonalAccessToken::findToken($response->json('data.token'))->abilities)->toBe(['adopter']);
});

it('stores the profile photo privately as webp', function () {
    $this->postJson('/api/adopter/register', validRegistration())->assertCreated();

    $path = Adopter::sole()->photo_path;
    expect($path)->toStartWith('adopters/')->toEndWith('.webp');
    Storage::disk('local')->assertExists($path);
    [$width] = getimagesizefromstring(Storage::disk('local')->get($path));
    expect($width)->toBe(1200);
});

it('validates name, email, password and photo', function () {
    Adopter::factory()->create(['email' => 'jana@example.test']);

    $this->postJson('/api/adopter/register', validRegistration([
        'name' => '',
        'password_confirmation' => 'anders',
        'photo' => UploadedFile::fake()->create('cv.pdf', 10, 'application/pdf'),
    ]))->assertUnprocessable()->assertJsonValidationErrors(['name', 'email', 'password', 'photo']);

    $this->postJson('/api/adopter/register', validRegistration(['email' => 'neu@example.test', 'photo' => null]))
        ->assertUnprocessable()->assertJsonValidationErrors(['photo']);
});
