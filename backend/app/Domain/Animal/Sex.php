<?php

namespace App\Domain\Animal;

enum Sex: string
{
    case Male = 'male';
    case Female = 'female';
    case Unknown = 'unknown';

    public function label(): string
    {
        return match ($this) {
            self::Male => 'männlich',
            self::Female => 'weiblich',
            self::Unknown => 'unbekannt',
        };
    }
}
