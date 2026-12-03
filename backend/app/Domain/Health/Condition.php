<?php

namespace App\Domain\Health;

use DateTimeImmutable;

/** Unveränderliche Sicht auf einen offenen Gesundheitszustand – ohne Datenbank/Eloquent. */
final readonly class Condition
{
    public function __construct(
        public string $label,
        public Severity $severity,
        public DateTimeImmutable $diagnosedAt,
    ) {}
}
