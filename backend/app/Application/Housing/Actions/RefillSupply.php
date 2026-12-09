<?php

namespace App\Application\Housing\Actions;

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyKind;
use App\Domain\Housing\SupplyLevel;
use App\Domain\Housing\SupplyReading;

/** Use Case: Personal hat Wasser oder Futter aufgefüllt → Vorrat wieder voll (B6). */
final class RefillSupply
{
    public function execute(Enclosure $enclosure, SupplyKind $kind): SupplyReading
    {
        return $enclosure->supplyReadings()->create([
            'kind' => $kind,
            'level' => SupplyLevel::full()->percent,
            'measured_at' => now(),
        ]);
    }
}
