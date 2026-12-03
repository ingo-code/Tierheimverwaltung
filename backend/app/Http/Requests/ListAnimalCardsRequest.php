<?php

namespace App\Http\Requests;

use App\Domain\Shared\Species;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ListAnimalCardsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Login kommt mit TS-M1
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'species' => ['nullable', Rule::enum(Species::class)],
            'area' => ['nullable', 'integer', 'exists:areas,id'],
            'cursor' => ['nullable', 'string'],
        ];
    }
}
