<?php

use App\Domain\Animal\Animal;
use App\Domain\Animal\Species;
use Database\Seeders\AnimalSeeder;

it('seeds 6 dogs and 4 cats', function () {
    $this->seed(AnimalSeeder::class);

    expect(Animal::where('species', Species::Dog)->count())->toBe(6)
        ->and(Animal::where('species', Species::Cat)->count())->toBe(4);
});
