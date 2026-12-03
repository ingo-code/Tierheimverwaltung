<?php

namespace App\Domain\Housing;

use App\Domain\Shared\DomainRuleViolation;

final class PlacementRejected extends DomainRuleViolation
{
    public static function enclosureFull(Enclosure $enclosure, int $occupied): self
    {
        return new self("Gehege {$enclosure->code} ist voll ({$occupied}/{$enclosure->capacity}).");
    }

    public static function speciesNotAllowed(Area $area): self
    {
        return new self("Im Bereich {$area->name} sind nur {$area->allowedSpeciesLabel()} erlaubt.");
    }

    public static function alreadyThere(Enclosure $enclosure): self
    {
        return new self("Das Tier ist bereits in Gehege {$enclosure->code}.");
    }

    public function field(): string
    {
        return 'enclosure_id';
    }
}
