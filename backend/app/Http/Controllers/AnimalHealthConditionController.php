<?php

namespace App\Http\Controllers;

use App\Application\Health\Actions\RecordHealthCondition;
use App\Application\Health\Actions\ResolveHealthCondition;
use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Http\Requests\StoreHealthConditionRequest;
use App\Http\Resources\HealthConditionResource;
use Illuminate\Http\JsonResponse;

final class AnimalHealthConditionController extends Controller
{
    public function store(Animal $animal, StoreHealthConditionRequest $request, RecordHealthCondition $record): JsonResponse
    {
        $condition = $record->execute($animal, $request->validated());

        return HealthConditionResource::make($condition)->response()->setStatusCode(201);
    }

    /** {healthCondition} ist per scopeBindings() an {animal} gebunden – fremde Zustände ergeben 404. */
    public function resolve(Animal $animal, HealthCondition $healthCondition, ResolveHealthCondition $resolve): HealthConditionResource
    {
        return HealthConditionResource::make($resolve->execute($healthCondition));
    }
}
