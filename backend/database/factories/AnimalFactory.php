<?php

namespace Database\Factories;

use App\Domain\Animal\Animal;
use App\Domain\Animal\AnimalStatus;
use App\Domain\Animal\Sex;
use App\Domain\Shared\Species;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Animal> */
class AnimalFactory extends Factory
{
    protected $model = Animal::class;

    private const DOG_BREEDS = ['Golden-Retriever-Mischling', 'Schäferhund', 'Labrador', 'Beagle', 'Terrier-Mischling', 'Podenco'];

    private const CAT_BREEDS = ['Europäisch Kurzhaar', 'Maine Coon', 'Britisch Kurzhaar', 'Hauskatze'];

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'species' => Species::Dog,
            'name' => fake()->unique()->firstName(),
            'breed' => fake()->randomElement(self::DOG_BREEDS),
            'sex' => fake()->randomElement(Sex::cases()),
            'color' => fake()->randomElement(['schwarz', 'braun', 'weiß', 'grau', 'getigert', 'gescheckt']),
            'birth_date' => fake()->optional(0.8)->dateTimeBetween('-12 years', '-2 months'),
            'birth_date_estimated' => fake()->boolean(),
            'weight_kg' => fake()->randomFloat(2, 5, 40),
        ];
    }

    public function dog(): static
    {
        return $this->state(fn () => [
            'species' => Species::Dog,
            'breed' => fake()->randomElement(self::DOG_BREEDS),
            'weight_kg' => fake()->randomFloat(2, 5, 40),
        ]);
    }

    public function adopted(): static
    {
        return $this->state(fn () => ['status' => AnimalStatus::Adopted]);
    }

    public function cat(): static
    {
        return $this->state(fn () => [
            'species' => Species::Cat,
            'breed' => fake()->randomElement(self::CAT_BREEDS),
            'weight_kg' => fake()->randomFloat(2, 2.5, 7),
        ]);
    }
}
