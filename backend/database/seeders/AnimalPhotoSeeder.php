<?php

namespace Database\Seeders;

use App\Application\Media\Actions\StoreAnimalPhoto;
use App\Domain\Animal\Animal;
use Illuminate\Database\Seeder;
use Illuminate\Http\UploadedFile;

/**
 * Dev-Fotos (Quelle und Lizenz: photos/CREDITS.md) über denselben Use Case wie der Upload –
 * also komprimiert als WebP, erstes Foto = Hauptfoto. Dateien heißen {species}-{n}.jpg
 * und werden je Tierart reihum verteilt. Tiere mit Foto bleiben unverändert.
 */
class AnimalPhotoSeeder extends Seeder
{
    public function __construct(private readonly string $directory = __DIR__.'/photos') {}

    public function run(): void
    {
        $storePhoto = app(StoreAnimalPhoto::class);

        Animal::query()->whereDoesntHave('photos')->orderBy('id')->get()
            ->groupBy(fn (Animal $animal) => $animal->species->value)
            ->each(function ($animals, string $species) use ($storePhoto) {
                $files = glob("{$this->directory}/{$species}-*.jpg") ?: [];
                sort($files, SORT_NATURAL);

                if ($files === []) {
                    return;
                }

                foreach ($animals->values() as $i => $animal) {
                    $file = $files[$i % count($files)];
                    $storePhoto->execute($animal, new UploadedFile($file, basename($file), 'image/jpeg', null, true));
                }
            });
    }
}
