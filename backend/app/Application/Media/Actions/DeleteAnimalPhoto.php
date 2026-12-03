<?php

namespace App\Application\Media\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** Use Case: Foto löschen (Datei + Eintrag). War es das Hauptfoto, rückt das nächste nach. */
final class DeleteAnimalPhoto
{
    public function execute(Animal $animal, AnimalPhoto $photo): void
    {
        DB::transaction(function () use ($animal, $photo) {
            $photo->delete();

            if ($photo->is_primary) {
                $animal->photos()->first()?->update(['is_primary' => true]);
            }
        });

        // Datei erst nach erfolgreichem DB-Commit löschen
        Storage::disk(AnimalPhoto::DISK)->delete($photo->path);
    }
}
