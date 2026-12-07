<?php

namespace App\Application\Animal\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Animal\SpeciesChangeNotAllowed;

/** Use Case: Stammdaten eines Tieres korrigieren – nur die mitgeschickten Felder. */
final class UpdateAnimal
{
    /**
     * @param  array<string, mixed>  $data  bereits validiert, nur mitgeschickte Felder
     *
     * @throws SpeciesChangeNotAllowed
     */
    public function execute(Animal $animal, array $data): Animal
    {
        $animal->fill($data);

        if ($animal->isDirty('species')) {
            $placement = $animal->currentPlacement()->with('enclosure')->first();

            if ($placement !== null) {
                throw SpeciesChangeNotAllowed::whilePlaced($placement->enclosure);
            }
        }

        $animal->save();

        return $animal;
    }
}
