<?php

namespace App\Http\Resources;

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyKind;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Gehege-Karte der Box-Seite (BX-3). Erwartet Eager Loading aus ListEnclosures.
 *
 * @mixin Enclosure
 */
final class EnclosureOverviewResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $animal = $this->currentPlacement?->animal;

        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->label()->short(),
            'area_id' => $this->area_id, // Frontend findet damit die passenden Tiere (form-options)
            'area' => $this->area->name,
            'size_m2' => $this->size_m2,
            'occupied' => $animal !== null,
            'animal' => $animal === null ? null : [
                'id' => $animal->id,
                'name' => $animal->name,
                'species_label' => $animal->species->label(),
                'photo_url' => $animal->primaryPhoto?->url(),
            ],
            'water' => $this->level(SupplyKind::Water),
            'food' => $this->level(SupplyKind::Food),
        ];
    }

    /** @return array{percent: int, is_low: bool} */
    private function level(SupplyKind $kind): array
    {
        $level = $this->supplyLevel($kind);

        return ['percent' => $level->percent, 'is_low' => $level->isLow()];
    }
}
