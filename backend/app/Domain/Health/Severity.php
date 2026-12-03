<?php

namespace App\Domain\Health;

/**
 * Schwere eines Gesundheitszustands (F5): drei Stufen gespeichert,
 * die Karte zeigt nur zwei Farben (observation und acute → rot).
 */
enum Severity: string
{
    case Healthy = 'healthy';
    case Observation = 'observation';
    case Acute = 'acute';

    /** Höher = schwerer. */
    public function rank(): int
    {
        return match ($this) {
            self::Healthy => 0,
            self::Observation => 1,
            self::Acute => 2,
        };
    }

    public function isAilment(): bool
    {
        return $this !== self::Healthy;
    }
}
