<?php

namespace App\Http\Controllers;

use App\Application\Matching\Actions\RecordSwipe;
use App\Application\Matching\Actions\SendMatchMessage;
use App\Application\Matching\Queries\ListCandidatesForAdopter;
use App\Application\Matching\Queries\ListMatchingSpecies;
use App\Application\Matching\Queries\ListUnseenMatches;
use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\Decision;
use App\Domain\Shared\Species;
use App\Http\Requests\ListCandidatesRequest;
use App\Http\Requests\SendMatchMessageRequest;
use App\Http\Requests\StoreSwipeRequest;
use App\Http\Resources\ConfirmedMatchResource;
use App\Http\Resources\PublicAnimalCardResource;
use App\Http\Resources\SwipeResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

final class MatchingController extends Controller
{
    public function species(Request $request, ListMatchingSpecies $listSpecies): JsonResponse
    {
        $rows = array_map(fn (array $row) => [
            'species' => $row['species']->value,
            'label' => $row['species']->pluralLabel(),
            'open_count' => $row['open_count'],
        ], $listSpecies->execute($this->knownAdopter($request)));

        return response()->json(['data' => $rows]);
    }

    public function candidates(ListCandidatesRequest $request, ListCandidatesForAdopter $listCandidates): AnonymousResourceCollection
    {
        return PublicAnimalCardResource::collection(
            $listCandidates->execute($this->knownAdopter($request), Species::from($request->string('species'))),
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

    public function unseenMatches(Request $request, ListUnseenMatches $listUnseen): AnonymousResourceCollection
    {
        return ConfirmedMatchResource::collection($listUnseen->execute($request->user()));
    }

    /** Autorisierung (nur der eigene Match) erledigt die Route über die Policy. */
    public function markSeen(AnimalMatch $match): Response
    {
        $match->markSeenByAdopter();

        return response()->noContent();
    }

    /** 202: angenommen – verschickt wird über die Queue. Autorisierung über die Policy an der Route. */
    public function sendMessage(SendMatchMessageRequest $request, AnimalMatch $match, SendMatchMessage $sendMessage): Response
    {
        $sendMessage->execute($match, $request->string('text')->trim()->value());

        return response()->noContent(202);
    }

    /** Öffentliche Routen: null = Gast, der noch keine Kontaktdaten angegeben hat. */
    private function knownAdopter(Request $request): ?Adopter
    {
        $user = $request->user('sanctum');

        return $user instanceof Adopter ? $user : null;
    }
}
