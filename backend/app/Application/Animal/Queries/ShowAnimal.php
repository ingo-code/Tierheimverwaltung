<?php

namespace App\Application\Animal\Queries;

use App\Domain\Animal\Animal;

/** Use Case: Detailansicht eines Tieres – Stammdaten plus Gehege, offene Gesundheitszustände und Fotos. */
final class ShowAnimal
{
    public function execute(Animal $animal): Animal
    {
        return $animal->load(['currentPlacement.enclosure.area', 'activeConditions', 'photos']);
    }
}
