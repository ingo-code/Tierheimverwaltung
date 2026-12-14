<?php

namespace App\Http\Rules;

/** Gemeinsame Grenzen für jedes hochgeladene Foto (Tierfotos und Profilfotos). */
final class PhotoUpload
{
    /** Schützt vor „Bildbomben“: kleine Datei, aber Maße, die beim Dekodieren den Speicher sprengen. */
    public const MAX_EDGE = 6000;

    /** @return list<string> */
    public static function rules(): array
    {
        return [
            'bail', 'image', 'mimes:jpeg,png,webp', 'max:10240', // max. 10 MB
            'dimensions:max_width='.self::MAX_EDGE.',max_height='.self::MAX_EDGE,
        ];
    }
}
