<?php

namespace App\Http\Requests;

use App\Domain\Animal\Sex;
use App\Domain\Shared\Species;
use App\Http\Rules\RecognizablePhoto;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Login kommt mit TS-M1
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        // Foto nur beim Anlegen Pflicht – deshalb nicht in fieldRules() (gilt auch fürs Bearbeiten)
        return [...self::fieldRules(), 'photo' => ['required', ...RecognizablePhoto::rules()]];
    }

    /**
     * Regeln pro Feld – EINE Stelle für Anlegen und Bearbeiten (UpdateAnimalRequest).
     *
     * @return array<string, list<mixed>>
     */
    public static function fieldRules(): array
    {
        return [
            'species' => ['required', Rule::enum(Species::class)],
            'name' => ['required', 'string', 'max:100'],
            'breed' => ['required', 'string', 'max:100'],
            'sex' => ['required', Rule::enum(Sex::class)],
            'color' => ['nullable', 'string', 'max:100'],
            'birth_date' => ['nullable', 'date', 'before_or_equal:today'],
            'birth_date_estimated' => ['sometimes', 'boolean'],
            'weight_kg' => ['nullable', 'numeric', 'between:0.1,120'],
        ];
    }
}
