<?php

namespace App\Application\Matching\Actions;

use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\RejectionReason;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

/** Use Case: Das Personal bestätigt oder lehnt einen neuen Match ab (F23, F34). */
final class HandleMatch
{
    public const DECISIONS = [MatchStatus::Confirmed, MatchStatus::Rejected];

    public function execute(AnimalMatch $match, MatchStatus $decision, User $staff): AnimalMatch
    {
        // „adopted“ gibt es nur zusammen mit dem Tier – über MarkAnimalAdopted
        if (! in_array($decision, self::DECISIONS, true)) {
            throw new InvalidArgumentException("HandleMatch entscheidet nur confirmed/rejected, nicht {$decision->value}.");
        }

        return DB::transaction(function () use ($match, $decision, $staff) {
            // Frisch und gesperrt lesen: zwei Mitarbeitende gleichzeitig oder eine parallele Vermittlung
            $match = AnimalMatch::query()->lockForUpdate()->findOrFail($match->id);

            // Nur aus „new“ heraus: das erzwingt MatchStatus::canTransitionTo() (sonst 422)
            $match->transitionTo(
                $decision,
                $staff,
                $decision === MatchStatus::Rejected ? RejectionReason::Declined : null,
            );

            return $match;
        });
    }
}
