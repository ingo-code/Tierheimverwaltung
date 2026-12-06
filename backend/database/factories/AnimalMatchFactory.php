<?php

namespace Database\Factories;

use App\Domain\Animal\Animal;
use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\Decision;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\Swipe;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Ein Match gehört immer zu einem Like – die Factory legt den passenden Swipe mit an.
 *
 * @extends Factory<AnimalMatch>
 */
class AnimalMatchFactory extends Factory
{
    protected $model = AnimalMatch::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'adopter_id' => Adopter::factory(),
            'animal_id' => Animal::factory(),
            'swipe_id' => fn (array $attributes) => Swipe::factory()->create([
                'adopter_id' => $attributes['adopter_id'],
                'animal_id' => $attributes['animal_id'],
                'decision' => Decision::Like,
            ])->id,
            'status' => MatchStatus::New,
        ];
    }

    public function confirmed(): static
    {
        return $this->state(fn () => ['status' => MatchStatus::Confirmed]);
    }
}
