<?php

namespace App\Application\Health\Actions;

use App\Domain\Health\ConditionAlreadyResolved;
use App\Domain\Health\HealthCondition;

/** Use Case: einen Gesundheitszustand als ausgeheilt markieren. */
final class ResolveHealthCondition
{
    /** @throws ConditionAlreadyResolved */
    public function execute(HealthCondition $condition): HealthCondition
    {
        if ($condition->isResolved()) {
            throw new ConditionAlreadyResolved;
        }

        $condition->update(['resolved_at' => today()]);

        return $condition;
    }
}
