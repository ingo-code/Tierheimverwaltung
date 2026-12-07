<?php

namespace App\Application\Animal\Actions;

use App\Domain\Animal\Animal;
use Illuminate\Support\Facades\DB;

/**
 * Use Case: Tier entfernen (Soft Delete, „nur ausblenden“).
 * Historie, Fotos, Gesundheit, Swipes und Matches bleiben erhalten – nur der Gehegeplatz wird frei.
 */
final class DeleteAnimal
{
    public function execute(Animal $animal): void
    {
        DB::transaction(function () use ($animal) {
            $animal->currentPlacement()->update(['removed_at' => now()]);
            $animal->delete();
        });
    }
}
