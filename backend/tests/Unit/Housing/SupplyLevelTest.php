<?php

use App\Domain\Housing\OccupancyPeriod;
use App\Domain\Housing\SupplyLevel;

function at(string $time): DateTimeImmutable
{
    return new DateTimeImmutable("2026-12-09 {$time}");
}

function levelAfter(int $start, string $since, string $now, array $periods, float $rate = 5): int
{
    return SupplyLevel::afterConsumption($start, at($since), at($now), $rate, $periods)->percent;
}

it('does not drop while the enclosure is free', function () {
    expect(levelAfter(100, '08:00', '18:00', []))->toBe(100);
});

it('drops by the rate per hour while occupied', function () {
    $period = new OccupancyPeriod(at('06:00'), null); // seit vor dem Auffüllen belegt

    expect(levelAfter(100, '08:00', '11:00', [$period]))->toBe(85)       // 3 h × 5 %
        ->and(levelAfter(100, '08:00', '11:00', [$period], 3))->toBe(91); // 3 h × 3 %
});

it('counts only the occupied part of the time', function () {
    $periods = [
        new OccupancyPeriod(at('09:00'), at('10:00')), // 1 h
        new OccupancyPeriod(at('12:00'), null),        // 12–14 Uhr = 2 h
    ];

    expect(levelAfter(90, '08:00', '14:00', $periods))->toBe(75); // 90 − 3 h × 5 %
});

it('ignores periods that ended before the reading', function () {
    $period = new OccupancyPeriod(at('01:00'), at('07:00'));

    expect(levelAfter(100, '08:00', '12:00', [$period]))->toBe(100);
});

it('never drops below zero', function () {
    $period = new OccupancyPeriod(at('00:00'), null);

    expect(levelAfter(10, '00:00', '23:00', [$period]))->toBe(0);
});

it('is low at 25 percent or less', function () {
    expect(SupplyLevel::of(25)->isLow())->toBeTrue()
        ->and(SupplyLevel::of(26)->isLow())->toBeFalse()
        ->and(SupplyLevel::full()->percent)->toBe(100);
});

it('rejects percentages outside 0–100', function (int $percent) {
    SupplyLevel::of($percent);
})->with([-1, 101])->throws(InvalidArgumentException::class);
