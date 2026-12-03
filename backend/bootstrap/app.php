<?php

use App\Domain\Shared\DomainRuleViolation;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Validation\ValidationException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        //
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Verletzte Geschäftsregeln sehen für das Frontend aus wie Validierungsfehler (422, Fehler pro Feld)
        $exceptions->map(
            DomainRuleViolation::class,
            fn (DomainRuleViolation $e) => ValidationException::withMessages([$e->field() => $e->getMessage()]),
        );
    })->create();
