<?php

namespace App\Http\Resources;

use App\Domain\Matching\Adopter;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Adopter */
final class AdopterResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'has_account' => $this->hasAccount(),
            'photo_url' => $this->photoUrl(),
        ];
    }
}
