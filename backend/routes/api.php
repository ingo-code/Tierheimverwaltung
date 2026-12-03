<?php

use App\Http\Controllers\AnimalCardController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\AnimalHealthConditionController;
use App\Http\Controllers\AnimalPhotoController;
use App\Http\Controllers\AnimalPlacementController;
use App\Http\Controllers\AreaController;
use App\Http\Controllers\HealthController;
use Illuminate\Support\Facades\Route;

Route::get('/health', HealthController::class);

Route::apiResource('animals', AnimalController::class)->only(['index', 'store']);

Route::get('/areas', AreaController::class);

// Interner Tierslider (Personal)
Route::get('/animal-cards', AnimalCardController::class);

Route::get('/animals/{animal}/placements', [AnimalPlacementController::class, 'index']);
Route::post('/animals/{animal}/placements', [AnimalPlacementController::class, 'store']);

Route::scopeBindings()->group(function () {
    Route::post('/animals/{animal}/health-conditions', [AnimalHealthConditionController::class, 'store']);
    Route::patch('/animals/{animal}/health-conditions/{healthCondition}/resolve', [AnimalHealthConditionController::class, 'resolve']);

    Route::post('/animals/{animal}/photos', [AnimalPhotoController::class, 'store']);
    Route::patch('/animals/{animal}/photos/{photo}/primary', [AnimalPhotoController::class, 'primary']);
    Route::delete('/animals/{animal}/photos/{photo}', [AnimalPhotoController::class, 'destroy']);
});
