<?php

namespace App\Http\Requests;

use App\Http\Rules\RecognizablePhoto;
use Illuminate\Foundation\Http\FormRequest;

final class StoreAnimalPhotoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Login kommt mit TS-M1
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'photo' => ['required', ...RecognizablePhoto::rules()],
        ];
    }
}
