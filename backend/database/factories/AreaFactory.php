<?php

namespace Database\Factories;

use App\Domain\Housing\Area;
use App\Domain\Shared\Species;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Area> */
class AreaFactory extends Factory
{
    protected $model = Area::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'name' => fake()->unique()->randomElement(['Hundeauslauf', 'Katzenhaus', 'Quarantäne', 'Kleintierhaus', 'Außengehege']),
            'allowed_species' => [Species::Dog, Species::Cat],
        ];
    }
}
