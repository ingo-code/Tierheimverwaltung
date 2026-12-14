<?php

namespace App\Application\Matching\Queries;

use App\Domain\Animal\Animal;
use App\Domain\Matching\Adopter;
use App\Domain\Shared\Species;
use Illuminate\Contracts\Pagination\CursorPaginator;
use Illuminate\Database\Eloquent\Builder;

/** Use Case: Karten zum Swipen – Tiere der gewählten Art, zu denen die Person noch nichts entschieden hat (Gäste: alle). */
final class ListCandidatesForAdopter
{
    public const PER_PAGE = 20;

    /** @return CursorPaginator<int, Animal> */
    public function execute(?Adopter $adopter, Species $species): CursorPaginator
    {
        return self::open($adopter)
            ->withCardData()
            ->where('species', $species)
            ->orderBy('id') // F14: Reihenfolge egal, aber stabil (Cursor)
            ->cursorPaginate(self::PER_PAGE);
    }

    /**
     * Noch offene Tiere für diese Person – auch Grundlage für die Zählung pro Tierart.
     * F28: nur Tiere im Bestand.
     *
     * @return Builder<Animal>
     */
    public static function open(?Adopter $adopter): Builder
    {
        return Animal::query()->inShelter()->when(
            $adopter,
            fn ($query, $adopter) => $query->whereDoesntHave('swipes', fn ($swipe) => $swipe->where('adopter_id', $adopter->id)),
        );
    }
}
