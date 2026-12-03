<?php

namespace App\Http\Resources;

use App\Domain\Media\AnimalPhoto;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin AnimalPhoto */
final class AnimalPhotoResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'url' => $this->url(),
            'width' => $this->width,
            'height' => $this->height,
            'size_bytes' => $this->size_bytes,
            'is_primary' => $this->is_primary,
        ];
    }
}
