<?php

namespace App\Http\Resources;

use App\Domain\Animal\Animal;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Animal */
final class AnimalResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'species' => $this->species->value,
            'species_label' => $this->species->label(),
            'name' => $this->name,
            'breed' => $this->breed,
            'sex' => $this->sex->value,
            'sex_label' => $this->sex->label(),
            'color' => $this->color,
            'birth_date' => $this->birth_date?->toDateString(),
            'birth_date_estimated' => $this->birth_date_estimated,
            'age_label' => $this->age()?->label(),
            'weight_kg' => $this->weightKg(),
            'status' => $this->status->value,
            'created_at' => $this->created_at?->toIso8601String(),

            // Nur in der Detailansicht (ShowAnimal lädt die Relationen) – die Liste bleibt schlank
            'enclosure' => $this->when(
                $this->relationLoaded('currentPlacement'),
                fn () => EnclosureLocationResource::makeOrNull($this->currentPlacement?->enclosure),
            ),
            'health' => $this->when(
                $this->relationLoaded('activeConditions'),
                fn () => [
                    ...$this->healthSummary()->toArray(),
                    'conditions' => HealthConditionResource::collection($this->activeConditions),
                ],
            ),
            'photos' => AnimalPhotoResource::collection($this->whenLoaded('photos')),
            // Tierakte zeigt den aus dem Gewicht berechneten Bedarf – fertiger Text, das Frontend rechnet nicht
            'water_need' => $this->when(
                $this->relationLoaded('photos'),
                fn () => ['label' => $this->waterNeed()->label()],
            ),
        ];
    }
}
