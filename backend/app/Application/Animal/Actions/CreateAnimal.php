<?php

namespace App\Application\Animal\Actions;

use App\Domain\Animal\Animal;

/** Use Case: ein neues Tier im Tierheim erfassen. */
final class CreateAnimal
{
    /**
     * @param  array{species: string, name: string, breed: string, sex: string, color?: string|null,
     *               birth_date?: string|null, birth_date_estimated?: bool,
     *               weight_kg?: float|int|string|null}  $data  bereits validiert
     */
    public function execute(array $data): Animal
    {
        return Animal::create($data);
    }
}
