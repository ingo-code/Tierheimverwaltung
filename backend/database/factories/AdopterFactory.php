<?php

namespace Database\Factories;

use App\Domain\Matching\Adopter;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/** @extends Factory<Adopter> */
class AdopterFactory extends Factory
{
    protected $model = Adopter::class;

    protected static ?string $password;

    /** @return array<string, mixed> */
    public function definition(): array
    {
        return [
            'name' => fake()->name(),
            'email' => fake()->unique()->safeEmail(),
            'password' => static::$password ??= Hash::make('password'),
            'photo_path' => 'adopters/'.fake()->uuid().'.webp',
        ];
    }

    /** Gast: hat beim ersten Interesse nur Name und E-Mail angegeben. */
    public function guest(): static
    {
        return $this->state(['password' => null, 'photo_path' => null]);
    }
}
