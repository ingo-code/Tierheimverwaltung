<?php

namespace App\Domain\Housing;

use DateTimeInterface;
use InvalidArgumentException;

/**
 * Füllstand eines Vorrats in Prozent (0–100) – reine Domain-Logik ohne Datenbank.
 * Simulation (B3): letzter Messwert minus Verbrauch in der belegten Zeit seither.
 */
final readonly class SupplyLevel
{
    public const LOW_THRESHOLD = 25;

    private function __construct(public int $percent) {}

    public static function of(int $percent): self
    {
        if ($percent < 0 || $percent > 100) {
            throw new InvalidArgumentException("Füllstand muss zwischen 0 und 100 liegen, war {$percent}.");
        }

        return new self($percent);
    }

    public static function full(): self
    {
        return new self(100);
    }

    /** @param  iterable<OccupancyPeriod>  $occupiedPeriods */
    public static function afterConsumption(
        int $startPercent,
        DateTimeInterface $since,
        DateTimeInterface $now,
        float $ratePerHour,
        iterable $occupiedPeriods,
    ): self {
        $occupiedSeconds = 0;
        foreach ($occupiedPeriods as $period) {
            $occupiedSeconds += $period->secondsWithin($since, $now);
        }

        $consumed = $occupiedSeconds / 3600 * $ratePerHour;

        return self::of(max(0, (int) round($startPercent - $consumed)));
    }

    public function isLow(): bool
    {
        return $this->percent <= self::LOW_THRESHOLD;
    }
}
