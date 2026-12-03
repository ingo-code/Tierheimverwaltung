<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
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
    ->in('Feature/Animals', 'Feature/Housing', 'Feature/Health', 'Feature/Media', 'Feature/Slider', 'Feature/Auth');
