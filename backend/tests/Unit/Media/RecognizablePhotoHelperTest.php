<?php

use App\Domain\Media\PhotoQuality;
use App\Infrastructure\Media\GdPhotoAnalyzer;

it('builds a test photo that passes the quality check', function () {
    $photo = recognizablePhoto(); // Variable hält die Temp-Datei am Leben
    $metrics = (new GdPhotoAnalyzer)->analyze($photo->getRealPath());

    expect(PhotoQuality::check($metrics))->toBe([]);
});
