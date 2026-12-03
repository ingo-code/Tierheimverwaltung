<?php

namespace App\Http\Resources;

use App\Domain\Matching\Swipe;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Swipe */
final class SwipeResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'animal_id' => $this->animal_id,
            'decision' => $this->decision->value,
            'matched' => $this->match !== null,
        ];
    }
}
