<?php

namespace App\Http\Requests;

use App\Domain\Matching\Decision;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreSwipeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // abgesichert über abilities:adopter
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'animal_id' => ['required', 'integer', 'exists:animals,id'],
            'decision' => ['required', Rule::enum(Decision::class)],
        ];
    }
}
