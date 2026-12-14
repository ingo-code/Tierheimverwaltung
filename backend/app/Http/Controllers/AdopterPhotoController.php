<?php

namespace App\Http\Controllers;

use App\Domain\Matching\Adopter;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

/** Liefert das private Profilfoto aus – die Route prüft vorher die Signatur. */
final class AdopterPhotoController extends Controller
{
    public function __invoke(Adopter $adopter): StreamedResponse
    {
        abort_if($adopter->photo_path === null, 404);

        return Storage::disk(Adopter::PHOTO_DISK)->response($adopter->photo_path, null, [
            'Content-Type' => 'image/webp',
            'Cache-Control' => 'private, max-age=1800',
        ]);
    }
}
