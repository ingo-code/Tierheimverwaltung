<?php

namespace App\Application\Matching\Queries;

use App\Domain\Matching\Adopter;
use App\Domain\Shared\Species;

/** Use Case: Tierart-Auswahl – wie viele neue Tiere warten pro Art auf diese Person? */
final class ListMatchingSpecies
{
    /** @return list<array{species: Species, open_count: int}> */
    public function execute(?Adopter $adopter): array
    {
        $counts = ListCandidatesForAdopter::open($adopter)
            ->toBase()
            ->selectRaw('species, count(*) as open_count')
            ->groupBy('species')
            ->pluck('open_count', 'species');

        return array_map(
            fn (Species $species) => ['species' => $species, 'open_count' => (int) ($counts[$species->value] ?? 0)],
            Species::cases(),
        );
    }
}
