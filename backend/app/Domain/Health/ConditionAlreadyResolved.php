<?php

namespace App\Domain\Health;

use App\Domain\Shared\DomainRuleViolation;

final class ConditionAlreadyResolved extends DomainRuleViolation
{
    public function __construct()
    {
        parent::__construct('Dieser Zustand ist bereits ausgeheilt.');
    }

    public function field(): string
    {
        return 'condition';
    }
}
