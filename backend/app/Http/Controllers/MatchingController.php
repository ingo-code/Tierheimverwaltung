<?php

namespace App\Http\Controllers;

use App\Application\Matching\Actions\RecordSwipe;
use App\Application\Matching\Queries\ListCandidatesForAdopter;
use App\Application\Matching\Queries\ListMatchingSpecies;
use App\Domain\Matching\Decision;
use App\Domain\Shared\Species;
use App\Http\Requests\ListCandidatesRequest;
use App\Http\Requests\StoreSwipeRequest;
use App\Http\Resources\PublicAnimalCardResource;
use App\Http\Resources\SwipeResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class MatchingController extends Controller
{
    public function species(Request $request, ListMatchingSpecies $listSpecies): JsonResponse
    {
        $rows = array_map(fn (array $row) => [
            'species' => $row['species']->value,
            'label' => $row['species']->pluralLabel(),
            'open_count' => $row['open_count'],
        ], $listSpecies->execute($request->user()));

        return response()->json(['data' => $rows]);
    }

    public function candidates(ListCandidatesRequest $request, ListCandidatesForAdopter $listCandidates): AnonymousResourceCollection
    {
        return PublicAnimalCardResource::collection(
            $listCandidates->execute($request->user(), Species::from($request->string('species'))),
        );
    }

    public function swipe(StoreSwipeRequest $request, RecordSwipe $recordSwipe): JsonResponse
    {
        $swipe = $recordSwipe->execute(
            $request->user(),
            $request->integer('animal_id'),
            Decision::from($request->string('decision')),
        );

        return SwipeResource::make($swipe)->response()->setStatusCode(201);
    }
}
