<?php

namespace Database\Factories;

use App\Domain\Housing\Area;
use App\Domain\Housing\Enclosure;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Enclosure> */
class EnclosureFactory extends Factory
{
    protected $model = Enclosure::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'area_id' => Area::factory(),
            // Zwei Ziffern: stößt nie mit festen Codes der Tests wie „A3“ zusammen
            'code' => strtoupper(fake()->unique()->bothify('?##')),
            'size_m2' => fake()->numberBetween(8, 45),
        ];
    }
}
