<?php

namespace App\Http\Controllers;

use App\Application\Auth\Actions\ApproveStaff;
use App\Application\Auth\Actions\RejectStaff;
use App\Application\Auth\Queries\ListPendingStaff;
use App\Http\Resources\StaffResource;
use App\Models\User;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/** Personal: wartende Personal-Konten ansehen, freigeben oder ablehnen. */
final class StaffRequestController extends Controller
{
    public function index(ListPendingStaff $listPending): AnonymousResourceCollection
    {
        return StaffResource::collection($listPending->execute());
    }

    public function approve(User $user, ApproveStaff $approve): Response
    {
        $approve->execute($user);

        return response()->noContent();
    }

    public function destroy(User $user, RejectStaff $reject): Response
    {
        $reject->execute($user);

        return response()->noContent();
    }
}
