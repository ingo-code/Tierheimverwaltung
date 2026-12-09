<?php

namespace App\Application\Animal\Actions;

use App\Application\Media\Actions\StoreAnimalPhoto;
use App\Domain\Animal\Animal;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;

/** Use Case: ein neues Tier mit Foto im Tierheim erfassen. Kein Tier ohne Foto (Transaktion). */
final class CreateAnimal
{
    public function __construct(private readonly StoreAnimalPhoto $storePhoto) {}

    /**
     * @param  array{species: string, name: string, breed: string, sex: string, color?: string|null,
     *               birth_date?: string|null, birth_date_estimated?: bool,
     *               weight_kg?: float|int|string|null}  $data  bereits validiert
     * @param  UploadedFile  $photo  bereits geprüft (RecognizablePhoto), wird Hauptfoto
     */
    public function execute(array $data, UploadedFile $photo): Animal
    {
        return DB::transaction(function () use ($data, $photo) {
            $animal = Animal::create($data);
            $this->storePhoto->execute($animal, $photo);

            return $animal;
        });
    }
}
