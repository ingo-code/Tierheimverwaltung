<?php

namespace App\Application\Matching\Queries;

use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use Illuminate\Database\Eloquent\Collection;

/** Use Case: Bestätigte Matches, die die Person noch nicht gesehen hat (Match-Screen, F27). */
final class ListUnseenMatches
{
    /** @return Collection<int, AnimalMatch> */
    public function execute(Adopter $adopter): Collection
    {
        return AnimalMatch::query()
            ->ofExistingAnimal()
            ->with(['adopter', 'animal' => fn ($animal) => $animal->withCardData()])
            ->where('adopter_id', $adopter->id)
            ->where('status', MatchStatus::Confirmed)
            ->whereNull('seen_by_adopter_at')
            ->orderBy('handled_at')
            ->get();
    }
}
