<?php

namespace App\Http\Resources;

use App\Domain\Housing\Placement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Placement */
final class PlacementResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'enclosure' => EnclosureResource::make($this->whenLoaded('enclosure')),
            'placed_at' => $this->placed_at->toIso8601String(),
            'removed_at' => $this->removed_at?->toIso8601String(),
            'reason' => $this->reason,
        ];
    }
}
