<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class SendMatchMessageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // nur eigener, bestätigter Match – prüft die Policy an der Route
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'text' => ['required', 'string', 'max:2000'],
        ];
    }
}
