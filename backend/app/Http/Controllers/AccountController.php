<?php

namespace App\Http\Controllers;

use App\Application\Auth\Actions\LogInAnyAccount;
use App\Application\Auth\Actions\RegisterAccount;
use App\Domain\Matching\Adopter;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterAccountRequest;
use Illuminate\Http\JsonResponse;

/** Gemeinsame Registrierung und Anmeldung für Personal und Interessent:innen. */
final class AccountController extends Controller
{
    public function register(RegisterAccountRequest $request, RegisterAccount $register): JsonResponse
    {
        $visitor = $request->user('sanctum');

        $result = $register->execute(
            $request->fullName(),
            $request->validated('email'),
            $request->validated('password'),
            $request->boolean('is_staff'),
            $visitor instanceof Adopter ? $visitor : null,
        );

        return response()->json(['data' => $result], 201);
    }

    public function login(LoginRequest $request, LogInAnyAccount $logIn): JsonResponse
    {
        return response()->json(['data' => $logIn->execute($request->string('email'), $request->string('password'))]);
    }
}
