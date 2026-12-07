<?php

namespace App\Domain\Animal;

use App\Domain\Housing\Enclosure;
use App\Domain\Shared\DomainRuleViolation;

/** Bereiche nehmen nur bestimmte Tierarten auf (TS-S2b) – darum keine neue Art, solange das Tier im Gehege sitzt. */
final class SpeciesChangeNotAllowed extends DomainRuleViolation
{
    public static function whilePlaced(Enclosure $enclosure): self
    {
        return new self("Die Tierart kann nicht geändert werden, solange das Tier in Gehege {$enclosure->code} sitzt.");
    }

    public function field(): string
    {
        return 'species';
    }
}
