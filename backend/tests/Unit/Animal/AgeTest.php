<?php

use App\Domain\Animal\Age;
use Carbon\CarbonImmutable;

function ageLabel(string $birthDate, bool $estimated = false, string $today = '2026-12-03'): string
{
    return Age::fromBirthDate(
        CarbonImmutable::parse($birthDate),
        $estimated,
        CarbonImmutable::parse($today),
    )->label();
}

it('labels animals younger than a year in months', function () {
    expect(ageLabel('2026-07-03'))->toBe('5 Monate')
        ->and(ageLabel('2025-12-04'))->toBe('11 Monate');
});

it('labels animals of a year or older in years', function () {
    expect(ageLabel('2023-12-03'))->toBe('3 Jahre')
        ->and(ageLabel('2023-12-04'))->toBe('2 Jahre');
});

it('uses singular forms for one month and one year', function () {
    expect(ageLabel('2026-11-03'))->toBe('1 Monat')
        ->and(ageLabel('2025-12-03'))->toBe('1 Jahr');
});

it('labels animals younger than one month', function () {
    expect(ageLabel('2026-11-20'))->toBe('unter 1 Monat');
});

it('prefixes estimated birth dates with ca.', function () {
    expect(ageLabel('2023-12-03', estimated: true))->toBe('ca. 3 Jahre')
        ->and(ageLabel('2026-07-03', estimated: true))->toBe('ca. 5 Monate');
});
