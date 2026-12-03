<?php

namespace App\Domain\Shared;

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

    public function pluralLabel(): string
    {
        return match ($this) {
            self::Dog => 'Hunde',
            self::Cat => 'Katzen',
        };
    }
}
