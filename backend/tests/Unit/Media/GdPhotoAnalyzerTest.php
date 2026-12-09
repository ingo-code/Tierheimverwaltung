<?php

use App\Domain\Media\PhotoQuality;
use App\Infrastructure\Media\GdPhotoAnalyzer;
use App\Infrastructure\Media\UnreadablePhoto;

function saveGdImage(GdImage $image): string
{
    $path = tempnam(sys_get_temp_dir(), 'photo').'.jpg';
    imagejpeg($image, $path, 90);

    return $path;
}

it('measures a real demo photo as good enough', function () {
    $metrics = (new GdPhotoAnalyzer)->analyze(dirname(__DIR__, 3).'/database/seeders/photos/dog-1.jpg');

    expect($metrics->width)->toBe(960)
        ->and($metrics->height)->toBe(1256)
        ->and(PhotoQuality::check($metrics))->toBe([]);
});

it('measures a single-coloured image as flat and blurry', function () {
    $image = imagecreatetruecolor(800, 600);
    imagefill($image, 0, 0, imagecolorallocate($image, 120, 120, 120));

    $metrics = (new GdPhotoAnalyzer)->analyze(saveGdImage($image));

    expect($metrics->brightness)->toEqualWithDelta(120.0, 1.0)
        ->and($metrics->contrast)->toEqualWithDelta(0.0, 0.5)
        ->and($metrics->sharpness)->toEqualWithDelta(0.0, 0.5);
});

it('measures a blurred photo as blurry', function () {
    $image = imagecreatefromjpeg(dirname(__DIR__, 3).'/database/seeders/photos/dog-1.jpg');
    for ($i = 0; $i < 25; $i++) {
        imagefilter($image, IMG_FILTER_GAUSSIAN_BLUR);
    }

    $metrics = (new GdPhotoAnalyzer)->analyze(saveGdImage($image));

    expect($metrics->sharpness)->toBeLessThan(PhotoQuality::MIN_SHARPNESS);
});

it('throws for files that are not images', function () {
    $path = tempnam(sys_get_temp_dir(), 'photo');
    file_put_contents($path, 'kein Bild');

    (new GdPhotoAnalyzer)->analyze($path);
})->throws(UnreadablePhoto::class);
