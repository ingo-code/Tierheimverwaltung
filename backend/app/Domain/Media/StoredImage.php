<?php

namespace App\Domain\Media;

/** Ergebnis einer gespeicherten, komprimierten Bilddatei. */
final readonly class StoredImage
{
    public function __construct(
        public string $path,
        public int $width,
        public int $height,
        public int $sizeBytes,
    ) {}
}
