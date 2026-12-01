<?php

use Tests\TestCase;

/*
| Feature-Tests laufen mit der Laravel-TestCase (HTTP-Helfer wie getJson()).
| RefreshDatabase wird aktiviert, sobald die erste Migration Daten braucht.
*/

pest()->extend(TestCase::class)
    // ->use(Illuminate\Foundation\Testing\RefreshDatabase::class)
    ->in('Feature');
