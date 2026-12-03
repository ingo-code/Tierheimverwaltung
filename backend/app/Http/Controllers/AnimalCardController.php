<?php

namespace App\Http\Controllers;

use App\Application\Slider\Queries\ListAnimalCards;
use App\Http\Requests\ListAnimalCardsRequest;
use App\Http\Resources\AnimalCardResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class AnimalCardController extends Controller
{
    public function __invoke(ListAnimalCardsRequest $request, ListAnimalCards $listCards): AnonymousResourceCollection
    {
        return AnimalCardResource::collection($listCards->execute($request->validated()));
    }
}
