<?php

namespace App\Application\Matching\Actions;

use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\MatchTransitionNotAllowed;
use App\Domain\Matching\RejectionReason;
use App\Models\User;
use App\Notifications\MatchRejectedNotification;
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

            // Das Personal entscheidet nur über neue Likes (sonst 422).
            // confirmed → rejected gibt es nur über eine Vermittlung (MarkAnimalAdopted).
            if ($match->status !== MatchStatus::New) {
                throw new MatchTransitionNotAllowed($match->status, $decision);
            }

            $match->transitionTo(
                $decision,
                $staff,
                $decision === MatchStatus::Rejected ? RejectionReason::Declined : null,
            );

            // F35: Mail geht erst nach dem Commit raus (afterCommit in der Notification)
            if ($match->status === MatchStatus::Rejected) {
                $match->adopter->notify(new MatchRejectedNotification($match));
            }

            return $match;
        });
    }
}
