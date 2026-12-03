<?php

namespace App\Domain\Animal;

use Carbon\CarbonImmutable;

/**
 * Alter eines Tieres als Anzeigewert, z. B. „ca. 3 Jahre“ oder „5 Monate“.
 * Reine Domain-Regel: kennt weder Datenbank noch HTTP.
 */
final readonly class Age
{
    private function __construct(
        private int $months,
        private bool $estimated,
    ) {}

    public static function fromBirthDate(
        CarbonImmutable $birthDate,
        bool $estimated,
        CarbonImmutable $today,
    ): self {
        $months = max(0, (int) $birthDate->diffInMonths($today));

        return new self($months, $estimated);
    }

    public function label(): string
    {
        $prefix = $this->estimated ? 'ca. ' : '';

        return $prefix.$this->amount();
    }

    private function amount(): string
    {
        if ($this->months < 1) {
            return 'unter 1 Monat';
        }

        if ($this->months < 12) {
            return $this->months === 1 ? '1 Monat' : "{$this->months} Monate";
        }

        $years = intdiv($this->months, 12);

        return $years === 1 ? '1 Jahr' : "{$years} Jahre";
    }
}
