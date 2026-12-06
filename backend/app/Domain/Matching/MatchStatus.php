<?php

namespace App\Domain\Matching;

/**
 * Lebenszyklus eines Matches. Erlaubte Übergänge:
 *   new → confirmed | rejected | adopted
 *   confirmed → adopted | rejected (nur über eine Vermittlung, F33)
 * rejected und adopted sind endgültig.
 */
enum MatchStatus: string
{
    case New = 'new';
    case Confirmed = 'confirmed';
    case Rejected = 'rejected';
    case Adopted = 'adopted';

    /**
     * Noch nicht abgeschlossen – solche Matches werden bei einer Vermittlung abgelehnt (F33).
     *
     * @return list<self>
     */
    public static function open(): array
    {
        return [self::New, self::Confirmed];
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, match ($this) {
            self::New => [self::Confirmed, self::Rejected, self::Adopted],
            self::Confirmed => [self::Adopted, self::Rejected],
            self::Rejected, self::Adopted => [],
        }, true);
    }
}
