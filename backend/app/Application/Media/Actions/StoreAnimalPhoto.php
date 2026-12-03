<?php

namespace App\Application\Media\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Http\UploadedFile;

/** Use Case: Foto für ein Tier hochladen. Das erste Foto wird automatisch Hauptfoto. */
final class StoreAnimalPhoto
{
    public function __construct(private readonly StoreCompressedImage $storeImage) {}

    public function execute(Animal $animal, UploadedFile $file): AnimalPhoto
    {
        $stored = $this->storeImage->execute($file, "animals/{$animal->id}", AnimalPhoto::DISK);

        return $animal->photos()->create([
            'path' => $stored->path,
            'width' => $stored->width,
            'height' => $stored->height,
            'size_bytes' => $stored->sizeBytes,
            'is_primary' => ! $animal->photos()->exists(),
            'sort_order' => (int) $animal->photos()->max('sort_order') + 1,
        ]);
    }
}
