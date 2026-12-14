<?php

namespace App\Application\Auth\Actions;

use App\Domain\Staff\StaffAlreadyApproved;
use App\Models\User;

/** Use Case: Personal-Anfrage ablehnen – das wartende Konto wird gelöscht. */
final class RejectStaff
{
    /** @throws StaffAlreadyApproved auch dann, wenn jemand anderes im selben Moment freigegeben hat */
    public function execute(User $user): void
    {
        if (User::query()->whereKey($user->getKey())->pending()->delete() === 0) {
            throw StaffAlreadyApproved::cannotReject();
        }
    }
}
