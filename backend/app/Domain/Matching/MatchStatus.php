<?php

namespace App\Domain\Matching;

enum MatchStatus: string
{
    case New = 'new';
    case Confirmed = 'confirmed';
    case Rejected = 'rejected';
    case Adopted = 'adopted';
}
