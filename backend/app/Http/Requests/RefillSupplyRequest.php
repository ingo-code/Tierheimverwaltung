<?php

namespace App\Http\Requests;

use App\Domain\Housing\SupplyKind;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class RefillSupplyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Zugriff regelt die Route (Personal-Token)
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'kind' => ['required', Rule::enum(SupplyKind::class)],
        ];
    }

    public function kind(): SupplyKind
    {
        return $this->enum('kind', SupplyKind::class);
    }
}
