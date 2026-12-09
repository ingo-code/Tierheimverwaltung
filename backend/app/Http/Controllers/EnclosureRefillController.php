<?php

namespace App\Http\Controllers;

use App\Application\Housing\Actions\RefillSupply;
use App\Domain\Housing\Enclosure;
use App\Http\Requests\RefillSupplyRequest;
use App\Http\Resources\SupplyReadingResource;
use Illuminate\Http\JsonResponse;

final class EnclosureRefillController extends Controller
{
    public function __invoke(Enclosure $enclosure, RefillSupplyRequest $request, RefillSupply $refillSupply): JsonResponse
    {
        $reading = $refillSupply->execute($enclosure, $request->kind());

        return SupplyReadingResource::make($reading)->response()->setStatusCode(201);
    }
}
