<?php

namespace App\Http\Resources;

use App\Domain\Housing\SupplyLevel;
use App\Domain\Housing\SupplyReading;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SupplyReading */
final class SupplyReadingResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $level = SupplyLevel::of($this->level);

        return [
            'kind' => $this->kind->value,
            'label' => $this->kind->label(),
            'percent' => $level->percent,
            'is_low' => $level->isLow(),
            'measured_at' => $this->measured_at->toIso8601String(),
        ];
    }
}
