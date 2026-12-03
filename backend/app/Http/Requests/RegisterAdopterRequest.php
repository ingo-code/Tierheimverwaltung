<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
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
            'email' => ['required', 'string', 'email', 'max:255', 'unique:adopters,email'],
            'password' => ['required', 'confirmed', Password::min(10)],
            'photo' => ['required', 'image', 'mimes:jpeg,png,webp', 'max:10240'], // Pflicht (F32)
        ];
    }
}
