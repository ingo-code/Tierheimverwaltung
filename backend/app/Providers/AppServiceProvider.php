<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Schutz gegen Passwort-Raten: 6 Login-Versuche pro Minute und IP
        RateLimiter::for('login', fn (Request $request) => Limit::perMinute(6)->by($request->ip()));
    }
}
