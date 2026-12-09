<?php

namespace App\Http\Requests;

use App\Application\Housing\Queries\ListEnclosures;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ListEnclosuresRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Zugriff regelt die Route (Personal-Token)
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'per_page' => ['nullable', 'integer', Rule::in(ListEnclosures::PAGE_SIZES)],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    public function perPage(): int
    {
        return $this->integer('per_page', ListEnclosures::DEFAULT_PAGE_SIZE);
    }
}
