<?php

use App\Application\Media\Actions\StoreCompressedImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(fn () => Storage::fake('public'));

it('stores an uploaded image as webp scaled down to 1200 px', function () {
    $upload = UploadedFile::fake()->image('balu.jpg', 3000, 2000);

    $stored = app(StoreCompressedImage::class)->execute($upload, 'animals/7', 'public');

    expect($stored->path)->toStartWith('animals/7/')->toEndWith('.webp')
        ->and($stored->width)->toBe(1200)
        ->and($stored->height)->toBe(800);
    Storage::disk('public')->assertExists($stored->path);

    $bytes = Storage::disk('public')->get($stored->path);
    expect(substr($bytes, 8, 4))->toBe('WEBP') // RIFF....WEBP-Signatur
        ->and($stored->sizeBytes)->toBe(strlen($bytes));
    [$width, $height] = getimagesizefromstring($bytes);
    expect([$width, $height])->toBe([1200, 800]);
});

it('keeps small images at their size', function () {
    $upload = UploadedFile::fake()->image('luna.png', 640, 480);

    $stored = app(StoreCompressedImage::class)->execute($upload, 'animals/8', 'public');

    expect([$stored->width, $stored->height])->toBe([640, 480]);
});

it('uses a random file name so nothing is overwritten', function () {
    $action = app(StoreCompressedImage::class);

    $first = $action->execute(UploadedFile::fake()->image('a.jpg'), 'animals/9', 'public');
    $second = $action->execute(UploadedFile::fake()->image('a.jpg'), 'animals/9', 'public');

    expect($first->path)->not->toBe($second->path);
});
