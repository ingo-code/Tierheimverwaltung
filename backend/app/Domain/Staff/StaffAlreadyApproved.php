<?php

namespace App\Domain\Staff;

use App\Domain\Shared\DomainRuleViolation;

final class StaffAlreadyApproved extends DomainRuleViolation
{
    public static function cannotReject(): self
    {
        return new self('Dieses Konto ist schon freigegeben und kann nicht mehr abgelehnt werden.');
    }

    public function field(): string
    {
        return 'staff';
    }
}
