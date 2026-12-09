<?php

use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Database\QueryException;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->animal = Animal::factory()->create();
});

function uploadPhoto(Animal $animal, ?UploadedFile $file = null)
{
    return test()->post(
        "/api/animals/{$animal->id}/photos",
        ['photo' => $file ?? recognizablePhoto()],
        ['Accept' => 'application/json'],
    );
}

it('uploads a photo and makes the first one primary', function () {
    $response = uploadPhoto($this->animal)
        ->assertCreated()
        ->assertJsonPath('data.is_primary', true)
        ->assertJsonPath('data.width', 1200)
        ->assertJsonPath('data.height', 900);

    $photo = AnimalPhoto::firstOrFail();
    expect($response->json('data.url'))->toBe(Storage::disk('public')->url($photo->path))
        ->and($this->animal->primaryPhoto->is($photo))->toBeTrue();
    Storage::disk('public')->assertExists($photo->path);
});

it('does not make later photos primary', function () {
    uploadPhoto($this->animal)->assertCreated();

    uploadPhoto($this->animal)
        ->assertCreated()
        ->assertJsonPath('data.is_primary', false);

    expect($this->animal->photos()->pluck('sort_order')->all())->toBe([1, 2]);
});

it('validates the upload', function () {
    $this->post("/api/animals/{$this->animal->id}/photos", [], ['Accept' => 'application/json'])
        ->assertUnprocessable()->assertJsonValidationErrors(['photo']);

    uploadPhoto($this->animal, UploadedFile::fake()->create('notiz.pdf', 100, 'application/pdf'))
        ->assertUnprocessable()->assertJsonValidationErrors(['photo']);

    uploadPhoto($this->animal, UploadedFile::fake()->image('riesig.jpg')->size(10_241))
        ->assertUnprocessable()->assertJsonValidationErrors(['photo']);
});

it('rejects photos on which the animal is hard to recognise', function () {
    uploadPhoto($this->animal, UploadedFile::fake()->image('schwarz.jpg', 1600, 1200))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['photo' => 'unscharf']);

    uploadPhoto($this->animal, recognizablePhoto(800, 500))
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['photo' => 'zu klein']);

    expect(AnimalPhoto::count())->toBe(0);
});

it('switches the primary photo', function () {
    uploadPhoto($this->animal);
    uploadPhoto($this->animal);
    [$first, $second] = $this->animal->photos()->get();

    $this->patchJson("/api/animals/{$this->animal->id}/photos/{$second->id}/primary")
        ->assertOk()
        ->assertJsonPath('data.is_primary', true);

    expect($first->fresh()->is_primary)->toBeFalse()
        ->and($this->animal->fresh()->primaryPhoto->is($second))->toBeTrue();
});

it('deletes a photo with its file and promotes the next one', function () {
    uploadPhoto($this->animal);
    uploadPhoto($this->animal);
    [$primary, $other] = $this->animal->photos()->get();

    $this->deleteJson("/api/animals/{$this->animal->id}/photos/{$primary->id}")->assertNoContent();

    Storage::disk('public')->assertMissing($primary->path);
    expect(AnimalPhoto::find($primary->id))->toBeNull()
        ->and($other->fresh()->is_primary)->toBeTrue();
});

it('returns 404 for a photo of another animal', function () {
    $foreign = AnimalPhoto::factory()->create();

    $this->patchJson("/api/animals/{$this->animal->id}/photos/{$foreign->id}/primary")->assertNotFound();
    $this->deleteJson("/api/animals/{$this->animal->id}/photos/{$foreign->id}")->assertNotFound();
});

it('allows only one primary photo per animal in the database', function () {
    AnimalPhoto::factory()->state(['animal_id' => $this->animal->id, 'is_primary' => true])->create();

    expect(fn () => AnimalPhoto::factory()->state(['animal_id' => $this->animal->id, 'is_primary' => true])->create())
        ->toThrow(QueryException::class);
});
