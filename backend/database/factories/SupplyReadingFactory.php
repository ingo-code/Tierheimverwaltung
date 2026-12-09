<?php

namespace Database\Factories;

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyKind;
use App\Domain\Housing\SupplyReading;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<SupplyReading> */
class SupplyReadingFactory extends Factory
{
    protected $model = SupplyReading::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'enclosure_id' => Enclosure::factory(),
            'kind' => fake()->randomElement(SupplyKind::cases()),
            'level' => fake()->numberBetween(0, 100),
            'measured_at' => now(),
        ];
    }
}
