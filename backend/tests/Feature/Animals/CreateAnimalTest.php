<?php

use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;

function validAnimal(array $overrides = []): array
{
    return array_merge([
        'species' => 'cat',
        'name' => 'Luna',
        'breed' => 'Europäisch Kurzhaar',
        'sex' => 'female',
        'color' => 'getigert',
        'birth_date' => '2023-12-03',
        'birth_date_estimated' => true,
        'photo' => recognizablePhoto(800, 600),
    ], $overrides);
}

beforeEach(function () {
    Carbon::setTestNow('2026-12-03 10:00:00');
    Storage::fake('public');
});

it('creates an animal and returns 201 with its json', function () {
    $response = $this->postJson('/api/animals', validAnimal());

    $response->assertCreated()
        ->assertJsonPath('data.name', 'Luna')
        ->assertJsonPath('data.species', 'cat')
        ->assertJsonPath('data.species_label', 'Katze')
        ->assertJsonPath('data.breed', 'Europäisch Kurzhaar')
        ->assertJsonPath('data.sex', 'female')
        ->assertJsonPath('data.sex_label', 'weiblich')
        ->assertJsonPath('data.color', 'getigert')
        ->assertJsonPath('data.birth_date', '2023-12-03')
        ->assertJsonPath('data.birth_date_estimated', true)
        ->assertJsonPath('data.age_label', 'ca. 3 Jahre');

    expect(Animal::count())->toBe(1)
        ->and($response->json('data.id'))->toBe(Animal::first()->id);
});

it('stores birth_date_estimated as false when omitted', function () {
    $payload = validAnimal();
    unset($payload['birth_date_estimated'], $payload['birth_date'], $payload['color']);

    $this->postJson('/api/animals', $payload)
        ->assertCreated()
        ->assertJsonPath('data.birth_date_estimated', false)
        ->assertJsonPath('data.birth_date', null)
        ->assertJsonPath('data.age_label', null)
        ->assertJsonPath('data.color', null);
});

it('rejects missing required fields with 422', function () {
    $this->postJson('/api/animals', [])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['species', 'name', 'breed', 'sex', 'photo']);

    expect(Animal::count())->toBe(0);
});

it('rejects an unknown sex or species', function () {
    $this->postJson('/api/animals', validAnimal(['sex' => 'other', 'species' => 'goat']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['sex', 'species']);
});

it('rejects a birth date in the future', function () {
    $this->postJson('/api/animals', validAnimal(['birth_date' => '2026-12-04']))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['birth_date']);
});

it('rejects texts longer than 100 characters', function () {
    $tooLong = str_repeat('a', 101);

    $this->postJson('/api/animals', validAnimal(['name' => $tooLong, 'breed' => $tooLong, 'color' => $tooLong]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['name', 'breed', 'color']);
});

it('stores an optional weight in kg', function () {
    $this->postJson('/api/animals', validAnimal(['weight_kg' => 4.25]))
        ->assertCreated()
        ->assertJsonPath('data.weight_kg', 4.25);

    $this->postJson('/api/animals', validAnimal(['weight_kg' => null]))
        ->assertCreated()
        ->assertJsonPath('data.weight_kg', null);
});

it('rejects a weight outside 0.1 to 120 kg', function (mixed $weight) {
    $this->postJson('/api/animals', validAnimal(['weight_kg' => $weight]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors('weight_kg');
})->with([0, 0.09, 120.5, 'schwer']);

it('stores the photo as primary photo of the new animal', function () {
    $response = $this->postJson('/api/animals', validAnimal())->assertCreated();

    $animal = Animal::findOrFail($response->json('data.id'));
    expect($animal->primaryPhoto)->not->toBeNull();
    Storage::disk('public')->assertExists($animal->primaryPhoto->path);
});

it('accepts a multipart form like the frontend sends it', function () {
    $this->post('/api/animals', [
        ...validAnimal(),
        'birth_date_estimated' => '1',
        'weight_kg' => '4.5',
        'color' => '',
    ], ['Accept' => 'application/json'])
        ->assertCreated()
        ->assertJsonPath('data.birth_date_estimated', true)
        ->assertJsonPath('data.weight_kg', 4.5)
        ->assertJsonPath('data.color', null);
});

it('rejects an animal without photo', function () {
    $payload = validAnimal();
    unset($payload['photo']);

    $this->postJson('/api/animals', $payload)
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['photo']);

    expect(Animal::count())->toBe(0);
});

it('rejects a photo on which the animal is hard to recognise and stores nothing', function () {
    $this->postJson('/api/animals', validAnimal(['photo' => UploadedFile::fake()->image('dunkel.jpg', 1600, 1200)]))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['photo' => 'zu dunkel']);

    expect(Animal::count())->toBe(0)
        ->and(AnimalPhoto::count())->toBe(0)
        ->and(Storage::disk('public')->allFiles())->toBe([]);
});
