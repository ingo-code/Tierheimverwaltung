<?php

namespace Database\Factories;

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Domain\Health\Severity;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<HealthCondition> */
class HealthConditionFactory extends Factory
{
    protected $model = HealthCondition::class;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'animal_id' => Animal::factory(),
            'label' => fake()->randomElement(['Ohrmilben', 'Zahnfehlstellung (Kontrolle)', 'Gebrochene Pfote', 'Chronischer Katzenschnupfen']),
            'severity' => fake()->randomElement([Severity::Observation, Severity::Acute]),
            'diagnosed_at' => fake()->dateTimeBetween('-6 months', 'now'),
            'resolved_at' => null,
            'note' => null,
        ];
    }
}
