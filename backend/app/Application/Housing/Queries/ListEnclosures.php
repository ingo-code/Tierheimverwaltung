<?php

namespace App\Application\Housing\Queries;

use App\Domain\Housing\Enclosure;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/** Box-Übersicht (BX-3): eine Seite Gehege mit allem, was die Karte braucht. */
final class ListEnclosures
{
    public const PAGE_SIZES = [2, 4, 6, 8];

    public const DEFAULT_PAGE_SIZE = 6;

    /** Relationen, die EnclosureOverviewResource braucht (auch nach dem Anlegen). */
    public const CARD_RELATIONS = ['area', 'placements', 'supplyReadings', 'currentPlacement.animal.primaryPhoto'];

    /** @return LengthAwarePaginator<int, Enclosure> */
    public function execute(int $perPage = self::DEFAULT_PAGE_SIZE): LengthAwarePaginator
    {
        return Enclosure::query()
            ->select('enclosures.*')
            ->join('areas', 'areas.id', '=', 'enclosures.area_id')
            ->orderBy('areas.name')
            ->orderBy('enclosures.code')
            ->with(self::CARD_RELATIONS)
            ->paginate($perPage);
    }

    /** Zähler über alle Gehege, nicht nur die aktuelle Seite (B8). @return array{occupied: int, free: int} */
    public function summary(): array
    {
        $total = Enclosure::query()->count();
        $occupied = Enclosure::query()->whereHas('currentPlacement')->count();

        return ['occupied' => $occupied, 'free' => $total - $occupied];
    }
}
