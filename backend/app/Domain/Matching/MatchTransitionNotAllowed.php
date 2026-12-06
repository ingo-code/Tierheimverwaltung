<?php

namespace App\Domain\Matching;

use App\Domain\Shared\DomainRuleViolation;

/** Ein Match darf nicht in den gewünschten Status wechseln (z. B. „rejected“ → „confirmed“) → 422. */
final class MatchTransitionNotAllowed extends DomainRuleViolation
{
    public function __construct(MatchStatus $from, MatchStatus $to, private readonly string $field = 'status')
    {
        parent::__construct("Ein Match mit Status „{$from->value}“ kann nicht auf „{$to->value}“ wechseln.");
    }

    public function field(): string
    {
        return $this->field;
    }
}
