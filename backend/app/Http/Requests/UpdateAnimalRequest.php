<?php

namespace App\Http\Requests;

use App\Http\Rules\RecognizablePhoto;
use Illuminate\Foundation\Http\FormRequest;

/** PATCH: gleiche Regeln wie beim Anlegen – aber jedes Feld nur, wenn es mitgeschickt wird („sometimes“). */
final class UpdateAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Zugriff regelt die Route (Ability „staff“)
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            ...array_map(
                fn (array $rules) => ['sometimes', ...$rules],
                StoreAnimalRequest::fieldRules(),
            ),
            // Neues Hauptfoto (optional) – gleiche Prüfung wie beim Anlegen
            'photo' => ['sometimes', ...RecognizablePhoto::rules()],
        ];
    }
}
