<?php

namespace App\Domain\Matching;

use RuntimeException;

/** F28: Das Tier ist nicht mehr im Bestand (vermittelt) – ein Swipe darauf ergibt 410 Gone. */
final class AnimalNotAvailable extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Dieses Tier hat bereits ein neues Zuhause gefunden.');
    }
}
