<?php

namespace App\Application\Auth\Queries;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

/** Personal-Konten, die auf Freigabe warten – älteste zuerst. */
final class ListPendingStaff
{
    /** @return Collection<int, User> */
    public function execute(): Collection
    {
        return User::query()->pending()->orderBy('created_at')->orderBy('id')->get();
    }
}
