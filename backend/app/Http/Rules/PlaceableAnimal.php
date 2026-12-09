<?php

namespace App\Http\Rules;

use App\Domain\Animal\Animal;
use App\Domain\Housing\Area;
use App\Domain\Housing\PlacementRejected;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Validierungsregel: Darf dieses Tier in ein neues Gehege des gewählten Bereichs?
 * Nur Tiere ohne aktuelles Gehege, deren Tierart der Bereich aufnimmt (Area::allows).
 */
final class PlaceableAnimal implements ValidationRule
{
    public function __construct(private readonly ?Area $area) {}

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        $animal = Animal::query()->find($value);
        if ($animal === null) {
            return; // „existiert nicht“ meldet die exists-Regel
        }

        if ($animal->currentPlacement()->exists()) {
            $fail('Dieses Tier hat bereits ein Gehege.');

            return;
        }

        if ($this->area !== null && ! $this->area->allows($animal->species)) {
            $fail(PlacementRejected::speciesNotAllowed($this->area)->getMessage());
        }
    }
}
