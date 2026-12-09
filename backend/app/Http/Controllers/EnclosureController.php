<?php

namespace App\Http\Controllers;

use App\Application\Housing\Actions\CreateEnclosure;
use App\Application\Housing\Actions\DeleteEnclosure;
use App\Application\Housing\Queries\ListEnclosures;
use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Http\Requests\ListEnclosuresRequest;
use App\Http\Requests\StoreEnclosureRequest;
use App\Http\Resources\EnclosureOverviewResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

final class EnclosureController extends Controller
{
    public function index(ListEnclosuresRequest $request, ListEnclosures $listEnclosures): AnonymousResourceCollection
    {
        return EnclosureOverviewResource::collection($listEnclosures->execute($request->perPage()))
            ->additional(['meta' => [
                'summary' => $listEnclosures->summary(),
                'page_sizes' => ListEnclosures::PAGE_SIZES, // für den Umschalter im Frontend
            ]]);
    }

    public function store(StoreEnclosureRequest $request, CreateEnclosure $createEnclosure): JsonResponse
    {
        $animalId = $request->validated('animal_id');

        $enclosure = $createEnclosure->execute(
            areaId: $request->integer('area_id'),
            code: $request->string('code')->toString(),
            sizeM2: $request->integer('size_m2'),
            waterLevel: $request->validated('water_level'),
            foodLevel: $request->validated('food_level'),
            animal: $animalId === null ? null : Animal::query()->findOrFail($animalId),
        );

        $enclosure->load(ListEnclosures::CARD_RELATIONS);

        return EnclosureOverviewResource::make($enclosure)->response()->setStatusCode(201);
    }

    public function destroy(Enclosure $enclosure, DeleteEnclosure $deleteEnclosure): Response
    {
        $deleteEnclosure->execute($enclosure);

        return response()->noContent();
    }
}
