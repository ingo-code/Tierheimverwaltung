<?php

namespace App\Http\Resources;

use App\Domain\Animal\Animal;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Interne Tierkarte (Personal): fertige Anzeigewerte, das Frontend rechnet nichts.
 * Erwartet withCardData() – sonst entstehen Einzelabfragen pro Karte.
 *
 * @mixin Animal
 */
final class AnimalCardResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $enclosure = $this->currentPlacement?->enclosure;

        return [
            'id' => $this->id,
            'name' => $this->name,
            'breed' => $this->breed,
            'species' => $this->species->value,
            'photo_url' => $this->primaryPhoto?->url(),
            'enclosure' => $enclosure === null ? null : [
                'code' => $enclosure->code,
                'area' => $enclosure->area->name,
                'label' => $enclosure->label()->full(),
            ],
            'health' => $this->healthSummary()->toArray(),
        ];
    }
}
