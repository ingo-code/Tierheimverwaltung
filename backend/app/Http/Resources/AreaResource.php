<?php

namespace App\Http\Resources;

use App\Domain\Housing\Area;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Area */
final class AreaResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'allowed_species' => $this->allowed_species->map->value->values(),
            'enclosures' => EnclosureResource::collection($this->whenLoaded('enclosures')),
        ];
    }
}
