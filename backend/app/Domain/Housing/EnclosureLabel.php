<?php

namespace App\Domain\Housing;

use Stringable;

/**
 * Anzeigename eines Geheges.
 * full():  „A3 · Hundeauslauf“ (Tierslider-Karte, intern)
 * short(): „Gehege A3“         (Match-Screen, F29)
 */
final readonly class EnclosureLabel implements Stringable
{
    public function __construct(
        private string $code,
        private string $areaName,
    ) {}

    public function full(): string
    {
        return "{$this->code} · {$this->areaName}";
    }

    public function short(): string
    {
        return "Gehege {$this->code}";
    }

    public function __toString(): string
    {
        return $this->full();
    }
}
