<?php

use App\Application\Health\HealthReport;

it('is healthy when the database is reachable', function () {
    $report = new HealthReport(databaseReachable: true);

    expect($report->isHealthy())->toBeTrue()
        ->and($report->toArray())->toBe(['status' => 'ok', 'database' => 'ok']);
});

it('is degraded when the database is unreachable', function () {
    $report = new HealthReport(databaseReachable: false);

    expect($report->isHealthy())->toBeFalse()
        ->and($report->toArray())->toBe(['status' => 'degraded', 'database' => 'unavailable']);
});
