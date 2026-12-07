<?php

namespace App\Application\Matching\Queries;

use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use Illuminate\Contracts\Pagination\CursorPaginator;

/** Use Case: Eingegangene Likes für das Personal, älteste zuerst (wer zuerst fragt, wird zuerst bearbeitet). */
final class ListMatches
{
    public const PER_PAGE = 20;

    /** @return CursorPaginator<int, AnimalMatch> */
    public function execute(?MatchStatus $status = null): CursorPaginator
    {
        return AnimalMatch::query()
            ->ofExistingAnimal()
            ->with(['adopter', 'animal.primaryPhoto'])
            ->when($status, fn ($query, $status) => $query->where('status', $status))
            ->orderBy('created_at')
            ->orderBy('id')
            ->cursorPaginate(self::PER_PAGE);
    }
}
