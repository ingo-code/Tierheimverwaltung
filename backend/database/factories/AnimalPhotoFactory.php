<?php

namespace Database\Factories;

use App\Domain\Animal\Animal;
use App\Domain\Media\AnimalPhoto;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AnimalPhoto> */
class AnimalPhotoFactory extends Factory
{
    protected $model = AnimalPhoto::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'animal_id' => Animal::factory(),
            'path' => 'animals/'.fake()->uuid().'.webp',
            'width' => 1200,
            'height' => 900,
            'size_bytes' => fake()->numberBetween(60_000, 200_000),
            'is_primary' => false,
            'sort_order' => 1,
        ];
    }
}
