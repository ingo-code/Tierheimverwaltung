<?php

namespace App\Application\Media\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Support\Facades\DB;

/** Use Case: anderes Foto zum Hauptfoto der Karte machen. */
final class SetPrimaryPhoto
{
    public function execute(Animal $animal, AnimalPhoto $photo): AnimalPhoto
    {
        DB::transaction(function () use ($animal, $photo) {
            // erst das alte zurücksetzen, sonst greift der Unique-Index
            $animal->photos()->where('is_primary', true)->update(['is_primary' => false]);
            $photo->update(['is_primary' => true]);
        });

        return $photo;
    }
}
