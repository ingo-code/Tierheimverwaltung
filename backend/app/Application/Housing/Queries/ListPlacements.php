<?php

namespace App\Application\Housing\Queries;

use App\Domain\Animal\Animal;
use App\Domain\Housing\Placement;
use Illuminate\Database\Eloquent\Collection;

/** Use Case: Gehege-Verlauf eines Tieres, neueste zuerst. */
final class ListPlacements
{
    /** @return Collection<int, Placement> */
    public function execute(Animal $animal): Collection
    {
        return $animal->placements()
            ->with('enclosure.area')
            ->get();
    }
}
