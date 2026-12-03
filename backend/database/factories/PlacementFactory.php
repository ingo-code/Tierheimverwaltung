<?php

namespace Database\Factories;

use App\Domain\Animal\Animal;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Placement> */
class PlacementFactory extends Factory
{
    protected $model = Placement::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'animal_id' => Animal::factory(),
            'enclosure_id' => Enclosure::factory(),
            'placed_at' => now(),
            'removed_at' => null,
            'reason' => null,
        ];
    }
}
