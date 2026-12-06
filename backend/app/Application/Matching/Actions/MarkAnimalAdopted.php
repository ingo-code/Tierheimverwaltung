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
use App\Notifications\MatchRejectedNotification;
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

            // Einzeln statt Massen-Update: gleiche Übergangsregel und je eine Mail pro Person (F35)
            $openMatches = AnimalMatch::query()
                ->with('adopter')
                ->where('animal_id', $animal->id)
                ->whereIn('status', MatchStatus::open())
                ->lockForUpdate()
                ->get();

            foreach ($openMatches as $openMatch) {
                $openMatch->transitionTo(MatchStatus::Rejected, $staff, RejectionReason::AnimalAdopted);
                $openMatch->adopter->notify(new MatchRejectedNotification($openMatch->setRelation('animal', $animal)));
            }

            return $animal;
        });
    }
}
