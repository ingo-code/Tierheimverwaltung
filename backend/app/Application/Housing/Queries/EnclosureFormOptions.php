<?php

namespace App\Application\Housing\Queries;

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyLevel;

/**
 * Auswahl für „Neues Gehege anlegen“ (BX-5): Bereiche mit den Tieren, die dort hinein dürfen,
 * dazu die Grenzen für Größe und „niedrig“ – das Frontend wählt nur aus, es entscheidet nichts.
 */
final class EnclosureFormOptions
{
    /** @return array<string, mixed> */
    public function execute(): array
    {
        $freeAnimals = Animal::query()
            ->inShelter()
            ->whereDoesntHave('currentPlacement')
            ->with('primaryPhoto')
            ->orderBy('name')
            ->get();

        $areas = Area::query()->orderBy('name')->get()->map(fn (Area $area) => [
            'id' => $area->id,
            'name' => $area->name,
            'placeable_animals' => $freeAnimals
                ->filter(fn (Animal $animal) => $area->allows($animal->species))
                ->map(fn (Animal $animal) => [
                    'id' => $animal->id,
                    'name' => $animal->name,
                    'species_label' => $animal->species->label(),
                    'photo_url' => $animal->primaryPhoto?->url(),
                ])
                ->values(),
        ]);

        return [
            'areas' => $areas,
            'size' => ['min' => Enclosure::MIN_SIZE, 'max' => Enclosure::MAX_SIZE],
            'low_threshold' => SupplyLevel::LOW_THRESHOLD,
        ];
    }
}
