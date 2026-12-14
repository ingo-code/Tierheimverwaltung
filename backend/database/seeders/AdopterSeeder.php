<?php

namespace Database\Seeders;

use App\Application\Media\Actions\StoreCompressedImage;
use App\Domain\Matching\Adopter;
use Illuminate\Database\Seeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

/**
 * Eine Demo-Interessentin, z. B. für direkte API-Aufrufe. Das Frontend braucht sie nicht, dort matchen Gäste.
 * Der Zugang läuft über `php artisan adopter:token`; das Passwort ist darum zufällig und wird nicht ausgegeben.
 */
class AdopterSeeder extends Seeder
{
    public const EMAIL = 'jana@tierheim.test';

    private const PHOTO = __DIR__.'/photos/dog-1.jpg';

    public function run(StoreCompressedImage $storeImage): void
    {
        if (Adopter::where('email', self::EMAIL)->exists()) {
            return;
        }

        $photo = new UploadedFile(self::PHOTO, basename(self::PHOTO), 'image/jpeg', null, true);

        Adopter::create([
            'name' => 'Jana Sommer',
            'email' => self::EMAIL,
            'password' => Str::password(16),
            'photo_path' => $storeImage->execute($photo, 'adopters', Adopter::PHOTO_DISK)->path,
        ]);
    }
}
