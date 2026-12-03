<?php

namespace App\Domain\Animal;

enum Species: string
{
    case Dog = 'dog';
    case Cat = 'cat';

    public function label(): string
    {
        return match ($this) {
            self::Dog => 'Hund',
            self::Cat => 'Katze',
        };
    }
}
