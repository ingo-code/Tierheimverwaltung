<?php

namespace App\Http\Resources;

use App\Domain\Health\HealthCondition;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin HealthCondition */
final class HealthConditionResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'label' => $this->label,
            'severity' => $this->severity->value,
            'diagnosed_at' => $this->diagnosed_at->toDateString(),
            'resolved_at' => $this->resolved_at?->toDateString(),
            'note' => $this->note,
        ];
    }
}
