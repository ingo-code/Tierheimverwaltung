<?php

use App\Domain\Media\PhotoMetrics;
use App\Domain\Media\PhotoProblem;
use App\Domain\Media\PhotoQuality;

/** Werte wie bei einem typischen Demo-Foto – jeder Test verändert genau einen davon. */
function goodMetrics(array $overrides = []): PhotoMetrics
{
    $values = array_merge([
        'width' => 960,
        'height' => 1280,
        'brightness' => 120.0,
        'contrast' => 60.0,
        'sharpness' => 2000.0,
    ], $overrides);

    return new PhotoMetrics(...$values);
}

it('accepts a sharp, well lit photo', function () {
    expect(PhotoQuality::check(goodMetrics()))->toBe([]);
});

it('accepts values exactly on the limits', function () {
    expect(PhotoQuality::check(goodMetrics([
        'width' => 600, 'brightness' => 40.0, 'contrast' => 25.0, 'sharpness' => 150.0,
    ])))->toBe([])
        ->and(PhotoQuality::check(goodMetrics(['height' => 600, 'brightness' => 225.0])))->toBe([]);
});

it('rejects photos whose shorter edge is below 600 px', function () {
    expect(PhotoQuality::check(goodMetrics(['width' => 599])))->toBe([PhotoProblem::TooSmall])
        ->and(PhotoQuality::check(goodMetrics(['height' => 599])))->toBe([PhotoProblem::TooSmall]);
});

it('rejects photos that are too dark or too bright', function () {
    expect(PhotoQuality::check(goodMetrics(['brightness' => 39.9])))->toBe([PhotoProblem::TooDark])
        ->and(PhotoQuality::check(goodMetrics(['brightness' => 225.1])))->toBe([PhotoProblem::TooBright]);
});

it('rejects photos with too little contrast', function () {
    expect(PhotoQuality::check(goodMetrics(['contrast' => 24.9])))->toBe([PhotoProblem::LowContrast]);
});

it('rejects blurry photos', function () {
    expect(PhotoQuality::check(goodMetrics(['sharpness' => 149.9])))->toBe([PhotoProblem::Blurry]);
});

it('reports every problem at once', function () {
    $problems = PhotoQuality::check(new PhotoMetrics(100, 100, 10.0, 5.0, 3.0));

    expect($problems)->toBe([
        PhotoProblem::TooSmall,
        PhotoProblem::TooDark,
        PhotoProblem::LowContrast,
        PhotoProblem::Blurry,
    ]);
});

it('explains every problem in german', function () {
    foreach (PhotoProblem::cases() as $problem) {
        expect($problem->message())->toBeString()->not->toBeEmpty();
    }
    expect(PhotoProblem::Blurry->message())->toContain('unscharf');
});
