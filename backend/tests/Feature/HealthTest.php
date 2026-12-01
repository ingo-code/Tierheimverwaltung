<?php

use Illuminate\Support\Facades\DB;

it('reports ok when the database is reachable', function () {
    $this->getJson('/api/health')
        ->assertOk()
        ->assertExactJson([
            'status' => 'ok',
            'database' => 'ok',
        ]);
});

it('reports degraded when the database is unavailable', function () {
    $connection = config('database.default');
    config(["database.connections.{$connection}.port" => 1]);
    DB::purge($connection);

    $this->getJson('/api/health')
        ->assertServiceUnavailable()
        ->assertExactJson([
            'status' => 'degraded',
            'database' => 'unavailable',
        ]);
});
