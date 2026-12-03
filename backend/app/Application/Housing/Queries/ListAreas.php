<?php

namespace App\Application\Housing\Queries;

use App\Domain\Housing\Area;
use Illuminate\Database\Eloquent\Collection;

/** Use Case: alle Bereiche mit ihren Gehegen (Stammdaten). */
final class ListAreas
{
    /** @return Collection<int, Area> */
    public function execute(): Collection
    {
        return Area::query()
            ->with('enclosures')
            ->orderBy('name')
            ->get();
    }
}
