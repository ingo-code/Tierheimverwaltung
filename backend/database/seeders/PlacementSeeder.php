<?php

namespace Database\Seeders;

use App\Application\Housing\Actions\PlaceAnimal;
use App\Domain\Animal\Animal;
use App\Domain\Animal\Species;
use App\Domain\Housing\Enclosure;
use Illuminate\Database\Seeder;

/** Setzt alle Tiere ohne Gehege in ein freies Gehege ihres Bereichs. Nutzt die echte Regel (PlaceAnimal). */
class PlacementSeeder extends Seeder
{
    private const AREA_FOR_SPECIES = [
        'dog' => 'Hundeauslauf',
        'cat' => 'Katzenhaus',
    ];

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
            ->whereRelation('area', 'name', self::AREA_FOR_SPECIES[$species->value])
            ->orderBy('code')
            ->get()
            ->first(fn (Enclosure $enclosure) => ! $enclosure->isFull());
    }
}
