<?php

namespace App\Domain\Matching;

/** F21: Pfeil links = pass, Pfeil rechts = like */
enum Decision: string
{
    case Like = 'like';
    case Pass = 'pass';

    public function createsMatch(): bool
    {
        return $this === self::Like;
    }
}
