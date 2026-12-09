<?php

namespace App\Http\Requests;

use App\Domain\Animal\AnimalStatus;
use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use App\Http\Rules\PlaceableAnimal;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class StoreEnclosureRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Zugriff regelt die Route (Personal-Token)
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $area = Area::query()->find($this->integer('area_id'));

        return [
            'area_id' => ['required', 'integer', 'exists:areas,id'],
            // eindeutig nur unter aktiven Gehegen – Codes gelöschter Gehege sind wieder frei
            'code' => ['required', 'string', 'max:20', Rule::unique('enclosures', 'code')->withoutTrashed()],
            'size_m2' => ['required', 'integer', 'between:'.Enclosure::MIN_SIZE.','.Enclosure::MAX_SIZE],
            'water_level' => ['nullable', 'integer', 'between:0,100'],
            'food_level' => ['nullable', 'integer', 'between:0,100'],
            'animal_id' => [
                'nullable',
                'integer',
                'bail',
                Rule::exists('animals', 'id')->withoutTrashed()->where('status', AnimalStatus::InShelter->value),
                new PlaceableAnimal($area),
            ],
        ];
    }
}
