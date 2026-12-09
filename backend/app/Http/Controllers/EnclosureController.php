<?php

namespace App\Http\Controllers;

use App\Application\Housing\Actions\DeleteEnclosure;
use App\Application\Housing\Queries\ListEnclosures;
use App\Domain\Housing\Enclosure;
use App\Http\Requests\ListEnclosuresRequest;
use App\Http\Resources\EnclosureOverviewResource;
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

    public function destroy(Enclosure $enclosure, DeleteEnclosure $deleteEnclosure): Response
    {
        $deleteEnclosure->execute($enclosure);

        return response()->noContent();
    }
}
