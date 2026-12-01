<?php

namespace App\Application\Health;

final readonly class HealthReport
{
    public function __construct(
        public bool $databaseReachable,
    ) {}

    public function isHealthy(): bool
    {
        return $this->databaseReachable;
    }

    /**
     * @return array{status: string, database: string}
     */
    public function toArray(): array
    {
        return [
            'status' => $this->isHealthy() ? 'ok' : 'degraded',
            'database' => $this->databaseReachable ? 'ok' : 'unavailable',
        ];
    }
}
