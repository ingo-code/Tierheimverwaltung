<?php

namespace App\Application\Health\Actions;

use App\Application\Health\HealthReport;
use Illuminate\Database\DatabaseManager;
use PDOException;

final class CheckHealth
{
    public function __construct(
        private readonly DatabaseManager $database,
    ) {}

    public function execute(): HealthReport
    {
        return new HealthReport(
            databaseReachable: $this->isDatabaseReachable(),
        );
    }

    private function isDatabaseReachable(): bool
    {
        try {
            $this->database->connection()->getPdo();

            return true;
        } catch (PDOException) {
            return false;
        }
    }
}
