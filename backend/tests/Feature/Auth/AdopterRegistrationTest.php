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
        'password' => testPassword(),
        'password_confirmation' => testPassword(),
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
    expect(Hash::check(testPassword(), $adopter->password))->toBeTrue()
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
});

it('registers a guest with just name and email', function () {
    $response = $this->postJson('/api/adopter/register', ['name' => 'Mia Berger', 'email' => 'mia@example.test'])
        ->assertCreated()
        ->assertJsonPath('data.adopter.name', 'Mia Berger')
        ->assertJsonPath('data.adopter.photo_url', null);

    expect(Adopter::sole()->password)->toBeNull()
        ->and(PersonalAccessToken::findToken($response->json('data.token'))->abilities)->toBe(['adopter']);
});

it('stores the optional photo of a guest', function () {
    $this->postJson('/api/adopter/register', [
        'name' => 'Mia Berger', 'email' => 'mia@example.test', 'photo' => UploadedFile::fake()->image('mia.jpg', 800, 800),
    ])->assertCreated();

    Storage::disk('local')->assertExists(Adopter::sole()->photo_path);
});

it('still requires name and email from guests', function () {
    $this->postJson('/api/adopter/register', [])->assertUnprocessable()->assertJsonValidationErrors([
        'name' => 'Bitte gib deinen Namen an.', 'email' => 'Bitte gib deine E-Mail-Adresse an.',
    ]);
});

it('never opens an existing account to a guest who enters the same email', function () {
    $account = Adopter::factory()->create(['email' => 'jana@example.test']);

    $response = $this->postJson('/api/adopter/register', ['name' => 'Fremd', 'email' => 'jana@example.test'])->assertCreated();

    expect($response->json('data.adopter.id'))->not->toBe($account->id)
        ->and($account->fresh()->name)->toBe($account->name);
});

it('throttles repeated registrations', function () {
    foreach (range(1, 6) as $i) {
        $this->postJson('/api/adopter/register', [])->assertUnprocessable();
    }

    $this->postJson('/api/adopter/register', validRegistration())->assertTooManyRequests();
    expect(Adopter::count())->toBe(0);
});

it('counts registrations and logins separately', function () {
    foreach (range(1, 6) as $i) {
        $this->postJson('/api/adopter/register', [])->assertUnprocessable();
    }

    $this->postJson('/api/adopter/login', [])->assertUnprocessable();
});

it('rejects photos with oversized pixel dimensions', function () {
    // Kleine Datei, riesige Maße („Bildbombe“): beim Dekodieren würde sie den Speicher sprengen
    $header = pack('N2C5', 30000, 30000, 8, 2, 0, 0, 0);
    $png = "\x89PNG\r\n\x1a\n".pack('N', 13).'IHDR'.$header.pack('N', crc32('IHDR'.$header));

    $this->postJson('/api/adopter/register', validRegistration([
        'photo' => UploadedFile::fake()->createWithContent('bombe.png', $png),
    ]))->assertUnprocessable()->assertJsonValidationErrors(['photo' => 'dimensions']);
});
