<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([StaffSeeder::class, AdopterSeeder::class, HousingSeeder::class, AnimalSeeder::class, PlacementSeeder::class, SupplySeeder::class, HealthSeeder::class, AnimalPhotoSeeder::class]);
    }
}
