<?php

namespace App\Domain\Media;

/**
 * Regel: Ist das Tier auf dem Foto gut zu erkennen?
 * Schwellwerte an den Demo-Fotos gemessen (siehe Inkrement 06).
 */
final class PhotoQuality
{
    public const MIN_EDGE_PX = 600;

    public const MIN_BRIGHTNESS = 40.0;

    public const MAX_BRIGHTNESS = 225.0;

    public const MIN_CONTRAST = 25.0;

    public const MIN_SHARPNESS = 150.0;

    /** @return list<PhotoProblem> leer = Foto ist in Ordnung */
    public static function check(PhotoMetrics $metrics): array
    {
        $problems = [];

        if (min($metrics->width, $metrics->height) < self::MIN_EDGE_PX) {
            $problems[] = PhotoProblem::TooSmall;
        }
        if ($metrics->brightness < self::MIN_BRIGHTNESS) {
            $problems[] = PhotoProblem::TooDark;
        }
        if ($metrics->brightness > self::MAX_BRIGHTNESS) {
            $problems[] = PhotoProblem::TooBright;
        }
        if ($metrics->contrast < self::MIN_CONTRAST) {
            $problems[] = PhotoProblem::LowContrast;
        }
        if ($metrics->sharpness < self::MIN_SHARPNESS) {
            $problems[] = PhotoProblem::Blurry;
        }

        return $problems;
    }
}
