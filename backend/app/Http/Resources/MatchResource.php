<?php

namespace App\Http\Resources;

use App\Domain\Matching\AnimalMatch;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Eingegangener Like aus Sicht des Personals: wer möchte welches Tier?
 * Erwartet geladene Relationen adopter und animal.primaryPhoto.
 *
 * @mixin AnimalMatch
 */
final class MatchResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status->value,
            'rejection_reason' => $this->rejection_reason?->value,
            'created_at' => $this->created_at->toIso8601String(),
            'handled_at' => $this->handled_at?->toIso8601String(),
            'adopter' => $this->whenLoaded('adopter', fn () => [
                'id' => $this->adopter->id,
                'name' => $this->adopter->name,
                'email' => $this->adopter->email,
                'photo_url' => $this->adopter->photoUrl(),
            ]),
            'animal' => $this->whenLoaded('animal', fn () => [
                'id' => $this->animal->id,
                'name' => $this->animal->name,
                'species' => $this->animal->species->value,
                'photo_url' => $this->animal->primaryPhoto?->url(),
            ]),
        ];
    }
}
