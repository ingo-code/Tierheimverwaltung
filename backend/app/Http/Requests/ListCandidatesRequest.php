<?php

namespace App\Http\Requests;

use App\Domain\Shared\Species;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ListCandidatesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // abgesichert über abilities:adopter
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'species' => ['required', Rule::enum(Species::class)],
            'cursor' => ['nullable', 'string'],
        ];
    }
}
