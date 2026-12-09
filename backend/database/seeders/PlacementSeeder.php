<?php

namespace Database\Seeders;

use App\Application\Housing\Actions\PlaceAnimal;
use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Shared\Species;
use Illuminate\Database\Seeder;

/** Setzt alle Tiere ohne Gehege in ein freies Gehege ihres Bereichs. Nutzt die echte Regel (PlaceAnimal). */
class PlacementSeeder extends Seeder
{
    public function run(PlaceAnimal $placeAnimal): void
    {
        Animal::query()->whereDoesntHave('currentPlacement')->orderBy('id')->each(
            function (Animal $animal) use ($placeAnimal) {
                $enclosure = $this->freeEnclosureFor($animal->species);

                if ($enclosure !== null) {
                    $placeAnimal->execute($animal, $enclosure->id, 'Aufnahme (Demo-Daten)');
                }
            },
        );
    }

    private function freeEnclosureFor(Species $species): ?Enclosure
    {
        return Enclosure::query()
            ->whereHas('area', fn ($area) => $area->whereJsonContains('allowed_species', $species->value))
            ->orderBy('code')
            ->get()
            ->first(fn (Enclosure $enclosure) => ! $enclosure->isOccupied());
    }
}
