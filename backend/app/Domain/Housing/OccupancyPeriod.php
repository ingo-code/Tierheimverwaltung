<?php

namespace App\Domain\Housing;

use DateTimeInterface;

/** Zeitraum, in dem ein Tier im Gehege war. Ende null = sitzt noch drin. */
final readonly class OccupancyPeriod
{
    public function __construct(
        public DateTimeInterface $start,
        public ?DateTimeInterface $end,
    ) {}

    /** Wie viele Sekunden dieses Zeitraums liegen zwischen $from und $to? */
    public function secondsWithin(DateTimeInterface $from, DateTimeInterface $to): int
    {
        $start = max($this->start->getTimestamp(), $from->getTimestamp());
        $end = min($this->end?->getTimestamp() ?? PHP_INT_MAX, $to->getTimestamp());

        return max(0, $end - $start);
    }
}
