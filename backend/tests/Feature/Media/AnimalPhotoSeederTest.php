<?php

use App\Domain\Animal\Animal;
use Database\Seeders\AnimalPhotoSeeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->dir = storage_path('framework/testing/seed-photos');
    File::ensureDirectoryExists($this->dir);
    foreach (['dog-1.jpg', 'dog-2.jpg', 'cat-1.jpg'] as $name) {
        $fake = UploadedFile::fake()->image($name, 1600, 1200);
        copy($fake->getRealPath(), "{$this->dir}/{$name}");
    }
});

afterEach(fn () => File::deleteDirectory($this->dir));

it('gives every animal a compressed primary photo of its species', function () {
    $dogs = Animal::factory()->dog()->count(3)->create();
    $cat = Animal::factory()->cat()->create();

    (new AnimalPhotoSeeder($this->dir))->run();

    foreach ([...$dogs, $cat] as $animal) {
        $photo = $animal->photos()->sole();
        expect($photo->is_primary)->toBeTrue()
            ->and($photo->width)->toBe(1200)
            ->and($photo->path)->toEndWith('.webp');
        Storage::disk('public')->assertExists($photo->path);
    }
});

it('skips animals that already have a photo', function () {
    $dog = Animal::factory()->dog()->create();

    (new AnimalPhotoSeeder($this->dir))->run();
    (new AnimalPhotoSeeder($this->dir))->run();

    expect($dog->photos()->count())->toBe(1);
});

it('leaves animals without photo when no file exists for their species', function () {
    File::delete("{$this->dir}/cat-1.jpg");
    $cat = Animal::factory()->cat()->create();

    (new AnimalPhotoSeeder($this->dir))->run();

    expect($cat->photos()->exists())->toBeFalse();
});
