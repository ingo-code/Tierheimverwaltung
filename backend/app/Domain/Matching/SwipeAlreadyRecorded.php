<?php

namespace App\Domain\Matching;

use RuntimeException;

/** F22: Eine Entscheidung ist endgültig – ein zweiter Swipe auf dasselbe Tier ist ein Konflikt (409). */
final class SwipeAlreadyRecorded extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('Für dieses Tier hast du dich bereits entschieden.');
    }
}
