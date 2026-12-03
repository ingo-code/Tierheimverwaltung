<?php

namespace App\Application\Media\Actions;

use App\Domain\Media\StoredImage;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;

/**
 * Speichert ein hochgeladenes Bild platzsparend (F8):
 * max. 1200 px Kantenlänge, WebP mit Qualität ~80, zufälliger Dateiname.
 * Wiederverwendet für Tierfotos (S4) und Profilfotos (M1).
 */
final class StoreCompressedImage
{
    public const MAX_EDGE = 1200;

    public const QUALITY = 80;

    public function execute(UploadedFile $file, string $directory, string $disk): StoredImage
    {
        $image = ImageManager::gd()
            ->read($file->getRealPath())
            ->scaleDown(width: self::MAX_EDGE, height: self::MAX_EDGE); // nur verkleinern, nie vergrößern

        $encoded = (string) $image->toWebp(quality: self::QUALITY);
        $path = trim($directory, '/').'/'.Str::uuid().'.webp';

        Storage::disk($disk)->put($path, $encoded);

        return new StoredImage($path, $image->width(), $image->height(), strlen($encoded));
    }
}
