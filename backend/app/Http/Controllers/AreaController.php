<?php

namespace App\Http\Controllers;

use App\Application\Housing\Queries\ListAreas;
use App\Http\Resources\AreaResource;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

final class AreaController extends Controller
{
    public function __invoke(ListAreas $listAreas): AnonymousResourceCollection
    {
        return AreaResource::collection($listAreas->execute());
    }
}
