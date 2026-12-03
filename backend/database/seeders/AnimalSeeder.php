<?php

namespace Database\Seeders;

use App\Domain\Animal\Animal;
use Illuminate\Database\Seeder;

class AnimalSeeder extends Seeder
{
    public function run(): void
    {
        Animal::factory()->dog()->count(6)->create();
        Animal::factory()->cat()->count(4)->create();
    }
}
