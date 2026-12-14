<?php

namespace App\Application\Matching\Actions;

use App\Application\Media\Actions\StoreCompressedImage;
use App\Domain\Matching\Adopter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Throwable;

/** Use Case: Interessent:in gibt Kontaktdaten an – als Gast (ohne Passwort) oder als Konto. Foto freiwillig (F32). */
final class RegisterAdopter
{
    public function __construct(private readonly StoreCompressedImage $storeImage) {}

    /** @return array{account: Adopter, token: string} */
    public function execute(string $name, string $email, ?string $password = null, ?UploadedFile $photo = null): array
    {
        $photoPath = $photo === null ? null : $this->storeImage->execute($photo, 'adopters', Adopter::PHOTO_DISK)->path;

        try {
            $adopter = Adopter::create([
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'photo_path' => $photoPath,
            ]);
        } catch (Throwable $e) {
            if ($photoPath !== null) {
                Storage::disk(Adopter::PHOTO_DISK)->delete($photoPath); // kein verwaistes Foto
            }
            throw $e;
        }

        return ['account' => $adopter, 'token' => $adopter->createToken('api', [Adopter::TOKEN_ABILITY])->plainTextToken];
    }
}
