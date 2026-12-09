<?php

namespace App\Application\Animal\Actions;

use App\Application\Media\Actions\SetPrimaryPhoto;
use App\Application\Media\Actions\StoreAnimalPhoto;
use App\Domain\Animal\Animal;
use App\Domain\Animal\SpeciesChangeNotAllowed;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/** Use Case: Stammdaten eines Tieres korrigieren – nur die mitgeschickten Felder, optional neues Hauptfoto. */
final class UpdateAnimal
{
    public function __construct(
        private readonly StoreAnimalPhoto $storePhoto,
        private readonly SetPrimaryPhoto $setPrimary,
    ) {}

    /**
     * @param  array<string, mixed>  $data  bereits validiert, nur mitgeschickte Felder
     * @param  UploadedFile|null  $photo  bereits geprüft; wird neues Hauptfoto, alte Fotos bleiben
     *
     * @throws SpeciesChangeNotAllowed
     */
    public function execute(Animal $animal, array $data, ?UploadedFile $photo = null): Animal
    {
        $animal->fill($data);

        if ($animal->isDirty('species')) {
            $placement = $animal->currentPlacement()->with('enclosure')->first();

            if ($placement !== null) {
                throw SpeciesChangeNotAllowed::whilePlaced($placement->enclosure);
            }
        }

        DB::transaction(function () use ($animal, $photo) {
            $animal->save();

            if ($photo !== null) {
                $this->setPrimary->execute($animal, $this->storePhoto->execute($animal, $photo));
            }
        });

        return $animal;
    }
}
