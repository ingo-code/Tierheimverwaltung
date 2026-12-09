<?php

namespace App\Http\Resources;

use App\Domain\Housing\Enclosure;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Enclosure */
final class EnclosureResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code' => $this->code,
            'size_m2' => $this->size_m2,
            'label' => $this->label()->full(),
        ];
    }
}
