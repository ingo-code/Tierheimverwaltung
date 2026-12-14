<?php

namespace App\Domain\Staff;

use App\Domain\Shared\DomainRuleViolation;

final class StaffNotApproved extends DomainRuleViolation
{
    public static function pending(): self
    {
        return new self('Dein Personal-Konto wartet noch auf die Freigabe durch das Tierheim.');
    }

    public function field(): string
    {
        return 'email';
    }
}
