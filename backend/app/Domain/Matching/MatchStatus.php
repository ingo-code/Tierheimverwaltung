<?php

namespace App\Domain\Matching;

/**
 * Lebenszyklus eines Matches. Erlaubte Übergänge:
 *   new → confirmed | rejected | adopted
 *   confirmed → adopted
 * rejected und adopted sind endgültig.
 */
enum MatchStatus: string
{
    case New = 'new';
    case Confirmed = 'confirmed';
    case Rejected = 'rejected';
    case Adopted = 'adopted';

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, match ($this) {
            self::New => [self::Confirmed, self::Rejected, self::Adopted],
            self::Confirmed => [self::Adopted],
            self::Rejected, self::Adopted => [],
        }, true);
    }
}
