<?php

use App\Domain\Matching\Adopter;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('local');
    Storage::disk('local')->put('adopters/jana.webp', 'webp-bytes');
    $this->adopter = Adopter::factory()->create(['photo_path' => 'adopters/jana.webp']);
});

it('serves the profile photo for a valid signature', function () {
    $this->get($this->adopter->photoUrl())
        ->assertOk()
        ->assertHeader('Content-Type', 'image/webp');
});

it('rejects missing or tampered signatures with 403', function () {
    $this->get("/api/media/adopters/{$this->adopter->id}")->assertForbidden();
    $this->get($this->adopter->photoUrl().'x')->assertForbidden();
});
