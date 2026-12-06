<?php

namespace App\Http\Requests;

use App\Application\Matching\Actions\HandleMatch;
use App\Domain\Matching\MatchStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class UpdateMatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // F34: alle Mitarbeitenden – abgesichert über abilities:staff
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(MatchStatus::class)->only(HandleMatch::DECISIONS)],
        ];
    }
}
