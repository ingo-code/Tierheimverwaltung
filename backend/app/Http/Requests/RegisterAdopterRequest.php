<?php

namespace App\Http\Requests;

use App\Http\Rules\PhotoUpload;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

final class RegisterAdopterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:100'],
            'email' => [
                'required', 'string', 'email', 'max:255',
                // Eindeutig nur unter Konten; Gäste (ohne Passwort) bekommen immer einen eigenen Eintrag
                Rule::when($this->filled('password'), [Rule::unique('adopters', 'email')->whereNotNull('password')]),
            ],
            'password' => ['nullable', 'confirmed', Password::min(10)],
            'photo' => ['nullable', ...PhotoUpload::rules()], // freiwillig (F32, geändert 2026-12-14)
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        return [
            'name.required' => 'Bitte gib deinen Namen an.',
            'email.required' => 'Bitte gib deine E-Mail-Adresse an.',
            'email.email' => 'Bitte gib eine gültige E-Mail-Adresse an.',
        ];
    }
}
