<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class StorePlacementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Login kommt mit TS-M1
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'enclosure_id' => ['required', 'integer', 'exists:enclosures,id'],
            'reason' => ['nullable', 'string', 'max:255'],
        ];
    }
}
