<?php

use App\Http\Controllers\AdopterAuthController;
use App\Http\Controllers\AdopterPhotoController;
use App\Http\Controllers\AnimalCardController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\AnimalHealthConditionController;
use App\Http\Controllers\AnimalPhotoController;
use App\Http\Controllers\AnimalPlacementController;
use App\Http\Controllers\AreaController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\MatchingController;
use App\Http\Controllers\StaffAuthController;
use Illuminate\Support\Facades\Route;

// ── Öffentlich ────────────────────────────────────────────────
Route::get('/health', HealthController::class);

Route::middleware('throttle:login')->group(function () {
    Route::post('/staff/login', [StaffAuthController::class, 'login']);
    Route::post('/adopter/login', [AdopterAuthController::class, 'login']);
});
Route::post('/adopter/register', [AdopterAuthController::class, 'register']);

// Privates Profilfoto: nur mit gültiger, zeitlich begrenzter Signatur
Route::get('/media/adopters/{adopter}', AdopterPhotoController::class)
    ->middleware('signed')
    ->name('media.adopter-photo');

// ── Personal (Token mit Ability „staff“) ──────────────────────
Route::middleware(['auth:sanctum', 'abilities:staff'])->group(function () {
    Route::get('/staff/me', [StaffAuthController::class, 'me']);
    Route::post('/staff/logout', [StaffAuthController::class, 'logout']);

    Route::apiResource('animals', AnimalController::class)->only(['index', 'store']);

    Route::get('/areas', AreaController::class);

    // Interner Tierslider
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
});

// ── Interessent:innen (Token mit Ability „adopter“) ───────────
Route::middleware(['auth:sanctum', 'abilities:adopter'])->group(function () {
    Route::get('/adopter/me', [AdopterAuthController::class, 'me']);
    Route::post('/adopter/logout', [AdopterAuthController::class, 'logout']);

    Route::get('/matching/species', [MatchingController::class, 'species']);
    Route::get('/matching/candidates', [MatchingController::class, 'candidates']);
    Route::post('/matching/swipes', [MatchingController::class, 'swipe']);
});
