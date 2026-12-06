<?php

namespace App\Http\Resources;

use App\Domain\Matching\AnimalMatch;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Match-Screen (F27): nach der Bestätigung darf die Person das Gehege sehen (F29),
 * die Gesundheit bleibt die öffentliche Ampel (F19).
 * Erwartet adopter und animal mit withCardData().
 *
 * @mixin AnimalMatch
 */
final class ConfirmedMatchResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $animal = $this->animal;

        return [
            'id' => $this->id,
            'headline_name' => $animal->name,
            'adopter_photo_url' => $this->adopter->photoUrl(),
            'animal' => [
                'name' => $animal->name,
                'breed' => $animal->breed,
                'photo_url' => $animal->primaryPhoto?->url(),
                'enclosure_label' => $animal->currentPlacement?->enclosure->label()->short(),
                'health' => $animal->healthSummary()->forPublic(),
            ],
        ];
    }
}
