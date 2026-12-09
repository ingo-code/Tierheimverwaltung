<?php

namespace App\Domain\Housing;

/** Vorrat im Gehege, den ein Sensor misst (BX-2). Verbrauch nur, solange ein Tier drin ist. */
enum SupplyKind: string
{
    case Water = 'water';
    case Food = 'food';

    /** Verbrauch in Prozentpunkten pro Stunde (Simulation, B4). */
    public function ratePerHour(): float
    {
        return match ($this) {
            self::Water => 5.0,
            self::Food => 3.0,
        };
    }

    public function label(): string
    {
        return match ($this) {
            self::Water => 'Wasser',
            self::Food => 'Futter',
        };
    }
}
