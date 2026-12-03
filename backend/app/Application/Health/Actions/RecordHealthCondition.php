<?php

namespace App\Application\Health\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;

/** Use Case: einen Gesundheitszustand für ein Tier erfassen. */
final class RecordHealthCondition
{
    /** @param  array{label: string, severity: string, diagnosed_at?: string|null, note?: string|null}  $data  validiert */
    public function execute(Animal $animal, array $data): HealthCondition
    {
        return $animal->healthConditions()->create([
            ...$data,
            'diagnosed_at' => $data['diagnosed_at'] ?? today(),
        ]);
    }
}
