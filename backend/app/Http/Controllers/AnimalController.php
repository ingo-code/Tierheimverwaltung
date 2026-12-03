<?php

namespace App\Http\Controllers;

use App\Application\Animal\Actions\CreateAnimal;
use App\Application\Animal\Queries\ListAnimals;
use App\Http\Requests\StoreAnimalRequest;
use App\Http\Resources\AnimalResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class AnimalController extends Controller
{
    public function index(ListAnimals $listAnimals): AnonymousResourceCollection
    {
        return AnimalResource::collection($listAnimals->execute());
    }

    public function store(StoreAnimalRequest $request, CreateAnimal $createAnimal): JsonResponse
    {
        $animal = $createAnimal->execute($request->validated());

        return AnimalResource::make($animal)
            ->response()
            ->setStatusCode(201);
    }
}
