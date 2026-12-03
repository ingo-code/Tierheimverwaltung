<?php

use App\Http\Controllers\AnimalController;
use App\Http\Controllers\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

Route::apiResource('animals', AnimalController::class)->only(['index', 'store']);
