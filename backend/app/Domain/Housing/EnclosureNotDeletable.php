<?php

namespace App\Domain\Housing;

use App\Domain\Shared\DomainRuleViolation;

final class EnclosureNotDeletable extends DomainRuleViolation
{
    public static function occupied(Enclosure $enclosure): self
    {
        return new self("Gehege {$enclosure->code} ist belegt – Tier zuerst umsetzen.");
    }

    public function field(): string
    {
        return 'enclosure';
    }
}
