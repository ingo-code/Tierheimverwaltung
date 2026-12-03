<?php

namespace App\Http\Controllers;

use App\Application\Auth\Actions\LogIn;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\StaffResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

final class StaffAuthController extends Controller
{
    public function login(LoginRequest $request, LogIn $logIn): JsonResponse
    {
        $result = $logIn->execute(User::class, User::TOKEN_ABILITY, $request->string('email'), $request->string('password'));

        return response()->json(['data' => ['token' => $result['token'], 'user' => StaffResource::make($result['account'])]]);
    }

    public function me(Request $request): StaffResource
    {
        return StaffResource::make($request->user());
    }

    public function logout(Request $request): Response
    {
        $request->user()->currentAccessToken()->delete();

        return response()->noContent();
    }
}
