<?php

namespace App\Http\Controllers;

use App\Application\Animal\Actions\CreateAnimal;
use App\Application\Animal\Actions\DeleteAnimal;
use App\Application\Animal\Actions\UpdateAnimal;
use App\Application\Animal\Queries\ListAnimals;
use App\Application\Animal\Queries\ShowAnimal;
use App\Domain\Animal\Animal;
use App\Http\Requests\StoreAnimalRequest;
use App\Http\Requests\UpdateAnimalRequest;
use App\Http\Resources\AnimalResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

final class AnimalController extends Controller
{
    public function index(ListAnimals $listAnimals): AnonymousResourceCollection
    {
        return AnimalResource::collection($listAnimals->execute());
    }

    public function show(Animal $animal, ShowAnimal $showAnimal): AnimalResource
    {
        return AnimalResource::make($showAnimal->execute($animal));
    }

    public function store(StoreAnimalRequest $request, CreateAnimal $createAnimal): JsonResponse
    {
        $animal = $createAnimal->execute($request->safe()->except('photo'), $request->file('photo'));

        return AnimalResource::make($animal)
            ->response()
            ->setStatusCode(201);
    }

    public function update(Animal $animal, UpdateAnimalRequest $request, UpdateAnimal $updateAnimal): AnimalResource
    {
        return AnimalResource::make(
            $updateAnimal->execute($animal, $request->safe()->except('photo'), $request->file('photo')),
        );
    }

    public function destroy(Animal $animal, DeleteAnimal $deleteAnimal): Response
    {
        $deleteAnimal->execute($animal);

        return response()->noContent();
    }
}
