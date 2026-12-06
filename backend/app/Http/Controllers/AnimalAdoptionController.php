<?php

namespace App\Http\Controllers;

use App\Application\Matching\Actions\MarkAnimalAdopted;
use App\Domain\Animal\Animal;
use App\Domain\Matching\AnimalMatch;
use App\Http\Requests\AdoptAnimalRequest;
use App\Http\Resources\AnimalResource;

/** Personal: Tier ist vermittelt (F28, F33). */
final class AnimalAdoptionController extends Controller
{
    public function __invoke(AdoptAnimalRequest $request, Animal $animal, MarkAnimalAdopted $markAdopted): AnimalResource
    {
        $match = AnimalMatch::findOrFail($request->integer('match_id'));

        return AnimalResource::make($markAdopted->execute($animal, $match, $request->user()));
    }
}
