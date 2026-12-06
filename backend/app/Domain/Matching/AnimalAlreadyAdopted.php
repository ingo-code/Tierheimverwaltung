<?php

namespace App\Domain\Matching;

use App\Domain\Shared\DomainRuleViolation;

/** Ein Tier kann nur einmal vermittelt werden → 422 am Feld match_id. */
final class AnimalAlreadyAdopted extends DomainRuleViolation
{
    public function __construct()
    {
        parent::__construct('Dieses Tier ist bereits vermittelt.');
    }

    public function field(): string
    {
        return 'match_id';
    }
}
