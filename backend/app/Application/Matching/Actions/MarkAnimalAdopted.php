<?php

namespace App\Application\Matching\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Animal\AnimalStatus;
use App\Domain\Matching\AnimalAlreadyAdopted;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\MatchTransitionNotAllowed;
use App\Domain\Matching\RejectionReason;
use App\Models\User;
use Illuminate\Support\Facades\DB;

/**
 * Use Case: Vermittlung. Alles oder nichts in EINER Transaktion:
 * Tier → adopted, auslösender Match → adopted, alle übrigen offenen Matches (new + confirmed) → rejected (F33).
 * Auch bestätigte, damit kein Match-Screen ein vermitteltes Tier zeigt.
 */
final class MarkAnimalAdopted
{
    public function execute(Animal $animal, AnimalMatch $match, User $staff): Animal
    {
        return DB::transaction(function () use ($animal, $match, $staff) {
            // Sperre auf das Tier: zweite Vermittlung und neue Likes (RecordSwipe) warten hier
            $animal = Animal::query()->lockForUpdate()->findOrFail($animal->id);
            $match = AnimalMatch::query()->lockForUpdate()->findOrFail($match->id);

            if ($animal->isAdopted()) {
                throw new AnimalAlreadyAdopted;
            }
            if (! $match->status->canTransitionTo(MatchStatus::Adopted)) {
                throw new MatchTransitionNotAllowed($match->status, MatchStatus::Adopted, 'match_id');
            }

            $animal->status = AnimalStatus::Adopted;
            $animal->save();

            $match->transitionTo(MatchStatus::Adopted, $staff);

            AnimalMatch::query()
                ->where('animal_id', $animal->id)
                ->whereIn('status', MatchStatus::open())
                ->update([
                    'status' => MatchStatus::Rejected,
                    'rejection_reason' => RejectionReason::AnimalAdopted,
                    'handled_by' => $staff->id,
                    'handled_at' => now(),
                    'updated_at' => now(),
                ]);

            return $animal;
        });
    }
}
