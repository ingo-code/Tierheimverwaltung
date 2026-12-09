<?php

namespace App\Http\Resources;

use App\Domain\Animal\Animal;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Öffentliche Tierkarte für Interessent:innen (F19): kein Gehege, keine Diagnose.
 * Gegenstück zur internen AnimalCardResource – gleiches Model, andere Sicht.
 *
 * @mixin Animal
 */
final class PublicAnimalCardResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'breed' => $this->breed,
            'species' => $this->species->value,
            'photo_url' => $this->primaryPhoto?->url(),
            'health' => $this->healthSummary()->forPublic(),
            'water_need' => ['label' => $this->waterNeed()->label()],
        ];
    }
}
