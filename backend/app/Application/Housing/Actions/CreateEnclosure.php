<?php

namespace App\Application\Housing\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyKind;
use App\Domain\Housing\SupplyLevel;
use Illuminate\Support\Facades\DB;

/**
 * Use Case: neues Gehege anlegen (BX-5) – mit Start-Füllständen und optional gleich einem Tier.
 * Alles in einer Transaktion: scheitert das Platzieren, gibt es auch kein Gehege.
 */
final class CreateEnclosure
{
    public function __construct(private readonly PlaceAnimal $placeAnimal) {}

    public function execute(
        int $areaId,
        string $code,
        int $sizeM2,
        ?int $waterLevel = null,
        ?int $foodLevel = null,
        ?Animal $animal = null,
    ): Enclosure {
        return DB::transaction(function () use ($areaId, $code, $sizeM2, $waterLevel, $foodLevel, $animal) {
            $enclosure = Enclosure::create(['area_id' => $areaId, 'code' => $code, 'size_m2' => $sizeM2]);

            $full = SupplyLevel::full()->percent;
            $enclosure->supplyReadings()->createMany([
                ['kind' => SupplyKind::Water, 'level' => $waterLevel ?? $full, 'measured_at' => now()],
                ['kind' => SupplyKind::Food, 'level' => $foodLevel ?? $full, 'measured_at' => now()],
            ]);

            if ($animal !== null) {
                $this->placeAnimal->execute($animal, $enclosure->id, 'Neues Gehege angelegt');
            }

            return $enclosure;
        });
    }
}
