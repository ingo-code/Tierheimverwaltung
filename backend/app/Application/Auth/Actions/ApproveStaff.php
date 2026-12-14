<?php

namespace App\Application\Auth\Actions;

use App\Models\User;

/** Use Case: Personal-Konto freigeben. Ab jetzt ist die Anmeldung mit allen Personal-Rechten möglich. */
final class ApproveStaff
{
    public function execute(User $user): void
    {
        if (! $user->isApproved()) {
            $user->update(['approved_at' => now()]);
        }
    }
}
