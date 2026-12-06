<?php

use App\Domain\Matching\Adopter;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/*
| Feature-Tests laufen mit der Laravel-TestCase (HTTP-Helfer wie getJson()).
| Tests mit Daten bekommen RefreshDatabase: Migrationen einmal, danach läuft
| jeder Test in einer Transaktion, die am Ende zurückgerollt wird.
| (HealthTest bewusst ohne – er trennt die DB-Verbindung absichtlich.)
*/

pest()->extend(TestCase::class)
    ->in('Feature');

pest()->use(RefreshDatabase::class)
    ->in('Feature/Animals', 'Feature/Housing', 'Feature/Health', 'Feature/Media', 'Feature/Slider', 'Feature/Auth', 'Feature/Matching', 'Feature/Matches', 'Feature/Console');

// Personal-Bereiche: jeder Test läuft mit einem Personal-Token (Ability „staff“).
// Zugriffsschutz selbst wird in Feature/Auth getestet.
pest()->beforeEach(fn () => actingAsStaff())
    ->in('Feature/Animals', 'Feature/Housing', 'Feature/Health', 'Feature/Media', 'Feature/Slider', 'Feature/Matches');

// Matching-Bereiche: jeder Test läuft als angemeldete Interessentin (Ability „adopter“).
pest()->beforeEach(function () {
    $this->adopter = actingAsAdopter();
})->in('Feature/Matching');

function actingAsStaff(?User $user = null): User
{
    $user ??= User::factory()->create();
    Sanctum::actingAs($user, ['staff']);

    return $user;
}

function actingAsAdopter(?Adopter $adopter = null): Adopter
{
    $adopter ??= Adopter::factory()->create();
    Sanctum::actingAs($adopter, ['adopter']);

    return $adopter;
}
