<?php

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use Database\Seeders\AnimalSeeder;
use Database\Seeders\HealthSeeder;

it('gives some demo animals health conditions', function () {
    $this->seed([AnimalSeeder::class, HealthSeeder::class]);

    $ailing = Animal::with('activeConditions')->get()
        ->filter(fn (Animal $animal) => ! $animal->healthSummary()->isHealthy());

    expect($ailing->count())->toBeBetween(2, 5)
        ->and(HealthCondition::whereNotNull('resolved_at')->count())->toBeGreaterThanOrEqual(1)
        ->and(Animal::count() - $ailing->count())->toBeGreaterThanOrEqual(5); // die meisten gesund
});

it('does not add conditions twice when run again', function () {
    $this->seed([AnimalSeeder::class, HealthSeeder::class]);
    $count = HealthCondition::count();

    $this->seed(HealthSeeder::class);

    expect(HealthCondition::count())->toBe($count);
});
