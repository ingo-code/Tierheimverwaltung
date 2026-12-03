<?php

use App\Domain\Health\Condition;
use App\Domain\Health\HealthSummary;
use App\Domain\Health\Severity;

function condition(string $label, Severity $severity, string $diagnosedAt = '2026-11-01'): Condition
{
    return new Condition($label, $severity, new DateTimeImmutable($diagnosedAt));
}

it('is healthy without active conditions', function () {
    $summary = HealthSummary::fromConditions([]);

    expect($summary->toArray())->toBe(['status' => 'healthy', 'label' => 'Gesund', 'more_count' => 0]);
});

it('shows the single ailment', function () {
    $summary = HealthSummary::fromConditions([condition('Chronischer Katzenschnupfen', Severity::Acute)]);

    expect($summary->toArray())->toBe(['status' => 'ailment', 'label' => 'Chronischer Katzenschnupfen', 'more_count' => 0]);
});

it('picks the most severe ailment and counts the others', function () {
    $summary = HealthSummary::fromConditions([
        condition('Zahnfehlstellung (Kontrolle)', Severity::Observation, '2026-11-20'),
        condition('Gebrochene Pfote', Severity::Acute, '2026-10-01'),
        condition('Leichtes Übergewicht', Severity::Observation, '2026-09-01'),
    ]);

    expect($summary->label)->toBe('Gebrochene Pfote')
        ->and($summary->moreCount)->toBe(2)
        ->and($summary->isHealthy())->toBeFalse();
});

it('picks the newest ailment when severity is equal', function () {
    $summary = HealthSummary::fromConditions([
        condition('Älter', Severity::Observation, '2026-10-01'),
        condition('Neuer', Severity::Observation, '2026-11-15'),
    ]);

    expect($summary->label)->toBe('Neuer')
        ->and($summary->moreCount)->toBe(1);
});

it('treats conditions with severity healthy as healthy', function () {
    $summary = HealthSummary::fromConditions([condition('Nachkontrolle ohne Befund', Severity::Healthy)]);

    expect($summary->toArray())->toBe(['status' => 'healthy', 'label' => 'Gesund', 'more_count' => 0]);
});

it('summarises for the public without diagnosis', function () {
    $ailing = HealthSummary::fromConditions([condition('Chronischer Katzenschnupfen', Severity::Acute)]);
    $healthy = HealthSummary::fromConditions([]);

    expect($ailing->forPublic())->toBe(['status' => 'ailment', 'label' => 'Besondere Pflege nötig'])
        ->and($healthy->forPublic())->toBe(['status' => 'healthy', 'label' => 'Gesund']);
});
