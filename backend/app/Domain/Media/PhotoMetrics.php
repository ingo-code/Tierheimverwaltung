<?php

namespace App\Domain\Media;

/**
 * Messwerte eines Fotos (Value Object). Woher sie kommen (GD, Test, …), ist dem Kern egal.
 *
 * brightness: mittlere Helligkeit 0–255, contrast: Standardabweichung der Helligkeit,
 * sharpness: Varianz des Laplace-Filters (je höher, desto mehr scharfe Kanten).
 */
final readonly class PhotoMetrics
{
    public function __construct(
        public int $width,
        public int $height,
        public float $brightness,
        public float $contrast,
        public float $sharpness,
    ) {}
}
