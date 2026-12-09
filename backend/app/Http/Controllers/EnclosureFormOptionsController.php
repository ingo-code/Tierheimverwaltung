<?php

namespace App\Http\Controllers;

use App\Application\Housing\Queries\EnclosureFormOptions;
use Illuminate\Http\JsonResponse;

final class EnclosureFormOptionsController extends Controller
{
    public function __invoke(EnclosureFormOptions $options): JsonResponse
    {
        return response()->json(['data' => $options->execute()]);
    }
}
