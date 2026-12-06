<?php

namespace App\Policies;

use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;

/** Interessent:innen dürfen nur ihre eigenen Matches anfassen. */
final class AnimalMatchPolicy
{
    public function markSeen(Adopter $adopter, AnimalMatch $match): bool
    {
        return $this->owns($adopter, $match);
    }

    /** F30: Schreiben darf nur, wessen Match bestätigt ist. */
    public function sendMessage(Adopter $adopter, AnimalMatch $match): bool
    {
        return $this->owns($adopter, $match) && $match->status === MatchStatus::Confirmed;
    }

    private function owns(Adopter $adopter, AnimalMatch $match): bool
    {
        return $match->adopter_id === $adopter->id;
    }
}
