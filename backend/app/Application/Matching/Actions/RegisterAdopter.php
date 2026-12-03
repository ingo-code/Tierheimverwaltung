<?php

namespace App\Application\Matching\Actions;

use App\Application\Media\Actions\StoreCompressedImage;
use App\Domain\Matching\Adopter;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Throwable;

/** Use Case: Interessent:in registriert sich selbst, mit Pflicht-Profilfoto (F32). */
final class RegisterAdopter
{
    public function __construct(private readonly StoreCompressedImage $storeImage) {}

    /** @return array{account: Adopter, token: string} */
    public function execute(string $name, string $email, string $password, UploadedFile $photo): array
    {
        $stored = $this->storeImage->execute($photo, 'adopters', Adopter::PHOTO_DISK);

        try {
            $adopter = Adopter::create([
                'name' => $name,
                'email' => $email,
                'password' => $password,
                'photo_path' => $stored->path,
            ]);
        } catch (Throwable $e) {
            Storage::disk(Adopter::PHOTO_DISK)->delete($stored->path); // kein verwaistes Foto
            throw $e;
        }

        return ['account' => $adopter, 'token' => $adopter->createToken('api', [Adopter::TOKEN_ABILITY])->plainTextToken];
    }
}
