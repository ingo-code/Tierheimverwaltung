<?php

namespace App\Http\Controllers;

use App\Application\Housing\Actions\PlaceAnimal;
use App\Application\Housing\Queries\ListPlacements;
use App\Domain\Animal\Animal;
use App\Http\Requests\StorePlacementRequest;
use App\Http\Resources\PlacementResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class AnimalPlacementController extends Controller
{
    public function index(Animal $animal, ListPlacements $listPlacements): AnonymousResourceCollection
    {
        return PlacementResource::collection($listPlacements->execute($animal));
    }

    public function store(Animal $animal, StorePlacementRequest $request, PlaceAnimal $placeAnimal): JsonResponse
    {
        $placement = $placeAnimal->execute(
            $animal,
            $request->integer('enclosure_id'),
            $request->validated('reason'),
        );

        return PlacementResource::make($placement)->response()->setStatusCode(201);
    }
}
