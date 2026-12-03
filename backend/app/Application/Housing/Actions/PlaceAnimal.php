<?php

namespace App\Application\Housing\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Housing\PlacementRejected;
use Illuminate\Support\Facades\DB;

/** Use Case: Tier in ein Gehege setzen bzw. umsetzen – mit Verlauf. */
final class PlaceAnimal
{
    /** @throws PlacementRejected */
    public function execute(Animal $animal, int $enclosureId, ?string $reason = null, ?int $placedBy = null): Placement
    {
        return DB::transaction(function () use ($animal, $enclosureId, $reason, $placedBy) {
            // Zeilensperre: zwei gleichzeitige Anfragen können das Gehege nicht überbelegen
            $enclosure = Enclosure::query()->lockForUpdate()->findOrFail($enclosureId);

            if (! $enclosure->area->allows($animal->species)) {
                throw PlacementRejected::speciesNotAllowed($enclosure->area);
            }

            $current = $animal->currentPlacement()->first();

            if ($current?->enclosure_id === $enclosure->id) {
                throw PlacementRejected::alreadyThere($enclosure);
            }

            $occupied = $enclosure->occupiedCount();
            if ($occupied >= $enclosure->capacity) {
                throw PlacementRejected::enclosureFull($enclosure, $occupied);
            }

            $now = now();
            $current?->update(['removed_at' => $now]);

            return Placement::create([
                'animal_id' => $animal->id,
                'enclosure_id' => $enclosure->id,
                'placed_at' => $now,
                'reason' => $reason,
                'placed_by' => $placedBy,
            ])->load('enclosure.area');
        });
    }
}
