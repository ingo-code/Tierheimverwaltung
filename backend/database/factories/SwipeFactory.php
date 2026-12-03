<?php

namespace Database\Factories;

use App\Domain\Animal\Animal;
use App\Domain\Matching\Adopter;
use App\Domain\Matching\Decision;
use App\Domain\Matching\Swipe;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Swipe> */
class SwipeFactory extends Factory
{
    protected $model = Swipe::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'adopter_id' => Adopter::factory(),
            'animal_id' => Animal::factory(),
            'decision' => Decision::Pass,
        ];
    }
}
