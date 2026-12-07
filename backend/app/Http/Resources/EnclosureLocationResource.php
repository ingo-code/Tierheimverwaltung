<?php

namespace App\Http\Resources;

use App\Domain\Housing\Enclosure;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Wo sitzt das Tier gerade? Gemeinsamer Baustein für Tierkarte (S5) und Tier-Detail (04).
 * Erwartet geladenes enclosure.area.
 *
 * @mixin Enclosure
 */
final class EnclosureLocationResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'code' => $this->code,
            'area' => $this->area->name,
            'label' => $this->label()->full(),
        ];
    }

    /** null, wenn das Tier in keinem Gehege sitzt. */
    public static function makeOrNull(?Enclosure $enclosure): ?self
    {
        return $enclosure === null ? null : self::make($enclosure);
    }
}
