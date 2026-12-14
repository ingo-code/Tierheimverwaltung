<?php

use App\Http\Controllers\AccountController;
use App\Http\Controllers\AdopterAuthController;
use App\Http\Controllers\AdopterPhotoController;
use App\Http\Controllers\AnimalAdoptionController;
use App\Http\Controllers\AnimalCardController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\AnimalHealthConditionController;
use App\Http\Controllers\AnimalPhotoController;
use App\Http\Controllers\AnimalPlacementController;
use App\Http\Controllers\AreaController;
use App\Http\Controllers\EnclosureController;
use App\Http\Controllers\EnclosureFormOptionsController;
use App\Http\Controllers\EnclosureRefillController;
use App\Http\Controllers\HealthController;
use App\Http\Controllers\MatchController;
use App\Http\Controllers\MatchingController;
use App\Http\Controllers\StaffAuthController;
use App\Http\Controllers\StaffRequestController;
use Illuminate\Support\Facades\Route;

// ── Öffentlich ────────────────────────────────────────────────
Route::get('/health', HealthController::class);

Route::middleware('throttle:login')->group(function () {
    Route::post('/login', [AccountController::class, 'login']); // Personal und Interessent:innen
    Route::post('/staff/login', [StaffAuthController::class, 'login']);
    Route::post('/adopter/login', [AdopterAuthController::class, 'login']);
});
Route::middleware('throttle:register')->group(function () {
    Route::post('/register', [AccountController::class, 'register']);
    Route::post('/adopter/register', [AdopterAuthController::class, 'register']);
});

// Gäste: Gehege und Tiere ansehen (mit Adopter-Token ohne die schon entschiedenen Tiere)
Route::get('/enclosures', [EnclosureController::class, 'index']);
Route::get('/matching/species', [MatchingController::class, 'species']);
Route::get('/matching/candidates', [MatchingController::class, 'candidates']);

// Privates Profilfoto: nur mit gültiger, zeitlich begrenzter Signatur
Route::get('/media/adopters/{adopter}', AdopterPhotoController::class)
    ->middleware('signed')
    ->name('media.adopter-photo');

// ── Personal (Token mit Ability „staff“) ──────────────────────
Route::middleware(['auth:sanctum', 'abilities:staff'])->group(function () {
    Route::get('/staff/me', [StaffAuthController::class, 'me']);
    Route::post('/staff/logout', [StaffAuthController::class, 'logout']);

    // Selbst registriertes Personal freigeben oder ablehnen
    Route::get('/staff/requests', [StaffRequestController::class, 'index']);
    Route::post('/staff/requests/{user}/approve', [StaffRequestController::class, 'approve'])->whereNumber('user');
    Route::delete('/staff/requests/{user}', [StaffRequestController::class, 'destroy'])->whereNumber('user');

    Route::apiResource('animals', AnimalController::class)->only(['index', 'store', 'show', 'update', 'destroy']);

    Route::get('/areas', AreaController::class);
    Route::get('/enclosures/form-options', EnclosureFormOptionsController::class);
    Route::apiResource('enclosures', EnclosureController::class)->only(['store', 'destroy']);
    Route::post('/enclosures/{enclosure}/refills', EnclosureRefillController::class);

    // Interner Tierslider
    Route::get('/animal-cards', AnimalCardController::class);

    // Eingegangene Likes (F23, F34) und Vermittlung (F28, F33)
    Route::get('/matches', [MatchController::class, 'index']);
    Route::patch('/matches/{match}', [MatchController::class, 'update']);
    Route::post('/animals/{animal}/adopt', AnimalAdoptionController::class);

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

    Route::post('/matching/swipes', [MatchingController::class, 'swipe']);

    // Match-Screen (F27)
    Route::get('/matching/matches/unseen', [MatchingController::class, 'unseenMatches']);
    Route::post('/matching/matches/{match}/seen', [MatchingController::class, 'markSeen'])->can('markSeen', 'match');
    Route::post('/matching/matches/{match}/message', [MatchingController::class, 'sendMessage'])->can('sendMessage', 'match');
});
