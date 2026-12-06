<?php

namespace App\Http\Requests;

use App\Domain\Animal\Animal;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class AdoptAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // abgesichert über abilities:staff
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        /** @var Animal $animal */
        $animal = $this->route('animal');

        return [
            // Der Match muss zu GENAU diesem Tier gehören
            'match_id' => ['required', 'integer', Rule::exists('matches', 'id')->where('animal_id', $animal->id)],
        ];
    }
}
