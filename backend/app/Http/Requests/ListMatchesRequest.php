<?php

namespace App\Http\Requests;

use App\Domain\Matching\MatchStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class ListMatchesRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // abgesichert über abilities:staff
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'status' => ['nullable', Rule::enum(MatchStatus::class)],
        ];
    }

    public function status(): ?MatchStatus
    {
        return $this->enum('status', MatchStatus::class);
    }
}
