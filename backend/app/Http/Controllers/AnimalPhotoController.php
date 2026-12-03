<?php

namespace App\Http\Controllers;

use App\Application\Media\Actions\DeleteAnimalPhoto;
use App\Application\Media\Actions\SetPrimaryPhoto;
use App\Application\Media\Actions\StoreAnimalPhoto;
use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use App\Http\Requests\StoreAnimalPhotoRequest;
use App\Http\Resources\AnimalPhotoResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;

final class AnimalPhotoController extends Controller
{
    public function store(Animal $animal, StoreAnimalPhotoRequest $request, StoreAnimalPhoto $storePhoto): JsonResponse
    {
        $photo = $storePhoto->execute($animal, $request->file('photo'));

        return AnimalPhotoResource::make($photo)->response()->setStatusCode(201);
    }

    public function primary(Animal $animal, AnimalPhoto $photo, SetPrimaryPhoto $setPrimary): AnimalPhotoResource
    {
        return AnimalPhotoResource::make($setPrimary->execute($animal, $photo));
    }

    public function destroy(Animal $animal, AnimalPhoto $photo, DeleteAnimalPhoto $deletePhoto): Response
    {
        $deletePhoto->execute($animal, $photo);

        return response()->noContent();
    }
}
