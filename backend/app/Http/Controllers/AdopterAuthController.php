<?php

namespace App\Http\Controllers;

use App\Application\Auth\Actions\LogIn;
use App\Application\Matching\Actions\RegisterAdopter;
use App\Domain\Matching\Adopter;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\RegisterAdopterRequest;
use App\Http\Resources\AdopterResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

final class AdopterAuthController extends Controller
{
    public function register(RegisterAdopterRequest $request, RegisterAdopter $register): JsonResponse
    {
        $result = $register->execute(
            $request->string('name'),
            $request->string('email'),
            $request->validated('password'),
            $request->file('photo'),
        );

        return $this->tokenResponse($result)->setStatusCode(201);
    }

    public function login(LoginRequest $request, LogIn $logIn): JsonResponse
    {
        return $this->tokenResponse(
            $logIn->execute(Adopter::class, Adopter::TOKEN_ABILITY, $request->string('email'), $request->string('password')),
        );
    }

    public function me(Request $request): AdopterResource
    {
        return AdopterResource::make($request->user());
    }

    public function logout(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }

    /** @param  array{account: mixed, token: string}  $result */
    private function tokenResponse(array $result): JsonResponse
    {
        return response()->json(['data' => ['token' => $result['token'], 'adopter' => AdopterResource::make($result['account'])]]);
    }
}
