<?php

namespace App\Http\Controllers;

use App\Application\Health\Actions\CheckHealth;
use Illuminate\Http\JsonResponse;
use Symfony\Component\HttpFoundation\Response;

final class HealthController extends Controller
{
    public function __invoke(CheckHealth $checkHealth): JsonResponse
    {
        $report = $checkHealth->execute();

        return response()->json(
            $report->toArray(),
            $report->isHealthy() ? Response::HTTP_OK : Response::HTTP_SERVICE_UNAVAILABLE,
        );
    }
}
