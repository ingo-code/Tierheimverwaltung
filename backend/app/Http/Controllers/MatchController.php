<?php

namespace App\Http\Controllers;

use App\Application\Matching\Actions\HandleMatch;
use App\Application\Matching\Queries\ListMatches;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Http\Requests\ListMatchesRequest;
use App\Http\Requests\UpdateMatchRequest;
use App\Http\Resources\MatchResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/** Personal: eingegangene Likes ansehen und bestätigen/ablehnen. */
final class MatchController extends Controller
{
    public function index(ListMatchesRequest $request, ListMatches $listMatches): AnonymousResourceCollection
    {
        return MatchResource::collection($listMatches->execute($request->status()));
    }

    public function update(UpdateMatchRequest $request, AnimalMatch $match, HandleMatch $handleMatch): MatchResource
    {
        $match = $handleMatch->execute($match, MatchStatus::from($request->string('status')), $request->user());

        return MatchResource::make($match->load(['adopter', 'animal.primaryPhoto']));
    }
}
