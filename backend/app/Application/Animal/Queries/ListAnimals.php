<?php

namespace App\Application\Animal\Queries;

use App\Domain\Animal\Animal;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;

/** Use Case: Tierbestand auflisten, neueste zuerst. */
final class ListAnimals
{
    public const PER_PAGE = 20;

    /** @return LengthAwarePaginator<int, Animal> */
    public function execute(): LengthAwarePaginator
    {
        return Animal::query()
            ->latest()
            ->latest('id') // stabile Reihenfolge bei gleichem Zeitstempel
            ->paginate(self::PER_PAGE);
    }
}
