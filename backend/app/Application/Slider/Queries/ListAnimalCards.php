<?php

namespace App\Application\Slider\Queries;

use App\Domain\Animal\Animal;
use Illuminate\Contracts\Pagination\CursorPaginator;

/** Use Case: Karten für den internen Tierslider (Personal), 20 pro Seite, per Cursor. */
final class ListAnimalCards
{
    public const PER_PAGE = 20;

    /**
     * @param  array{species?: string|null, area?: int|string|null}  $filter
     * @return CursorPaginator<int, Animal>
     */
    public function execute(array $filter = []): CursorPaginator
    {
        // F28: nur Tiere im Bestand – der Status kommt mit TS-M3, bis dahin alle Tiere
        return Animal::query()
            ->withCardData()
            ->when($filter['species'] ?? null, fn ($query, $species) => $query->where('species', $species))
            ->when($filter['area'] ?? null, fn ($query, $areaId) => $query->whereHas(
                'currentPlacement.enclosure',
                fn ($enclosure) => $enclosure->where('area_id', $areaId),
            ))
            ->orderBy('id') // F11: Reihenfolge egal, aber stabil (nötig für den Cursor)
            ->cursorPaginate(self::PER_PAGE);
    }
}
