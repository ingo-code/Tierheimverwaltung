<?php

use App\Domain\Matching\AnimalNotAvailable;
use App\Domain\Matching\SwipeAlreadyRecorded;
use App\Domain\Shared\DomainRuleViolation;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\Http\Middleware\CheckAbilities;
use Symfony\Component\HttpKernel\Exception\ConflictHttpException;
use Symfony\Component\HttpKernel\Exception\GoneHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // abilities:staff → Token muss diese Ability haben, sonst 403
        $middleware->alias(['abilities' => CheckAbilities::class]);

        // Erst Rechte prüfen, dann {animal} usw. laden – sonst verrät ein 404, welche IDs es gibt
        $middleware->prependToPriorityList(before: SubstituteBindings::class, prepend: CheckAbilities::class);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Die API antwortet immer mit JSON (401 statt Weiterleitung auf eine Login-Seite)
        $exceptions->shouldRenderJsonWhen(fn (Request $request) => $request->is('api/*') || $request->expectsJson());

        // Verletzte Geschäftsregeln sehen für das Frontend aus wie Validierungsfehler (422, Fehler pro Feld)
        $exceptions->map(
            DomainRuleViolation::class,
            fn (DomainRuleViolation $e) => ValidationException::withMessages([$e->field() => $e->getMessage()]),
        );

        // Endgültige Entscheidung schon getroffen (F22) → 409 Conflict
        $exceptions->map(SwipeAlreadyRecorded::class, fn (SwipeAlreadyRecorded $e) => new ConflictHttpException($e->getMessage(), $e));

        // F28: Tier ist vermittelt und nicht mehr verfügbar → 410 Gone
        $exceptions->map(AnimalNotAvailable::class, fn (AnimalNotAvailable $e) => new GoneHttpException($e->getMessage(), $e));
    })->create();
