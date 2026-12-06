<?php

namespace App\Policies;

use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;

/** Interessent:innen dürfen nur ihre eigenen Matches anfassen. */
final class AnimalMatchPolicy
{
    public function markSeen(Adopter $adopter, AnimalMatch $match): bool
    {
        return $match->adopter_id === $adopter->id;
    }
}
