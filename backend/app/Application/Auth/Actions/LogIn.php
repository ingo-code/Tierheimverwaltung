<?php

namespace App\Application\Auth\Actions;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\HasApiTokens;

/**
 * Use Case: Anmelden mit E-Mail + Passwort → Bearer-Token mit genau einer Ability.
 * Gilt für Personal (User) und Interessent:innen (Adopter) – eine Stelle, keine Kopie.
 */
final class LogIn
{
    /**
     * @param  class-string<Model>  $accountClass  Model mit HasApiTokens und Spalte password
     * @return array{account: Model, token: string}
     */
    public function execute(string $accountClass, string $ability, string $email, string $password): array
    {
        /** @var (Model&HasApiTokens)|null $account */
        $account = $accountClass::query()->where('email', $email)->first();

        if ($account === null || ! Hash::check($password, $account->password)) {
            throw ValidationException::withMessages(['email' => 'Diese Zugangsdaten sind ungültig.']);
        }

        return ['account' => $account, 'token' => $account->createToken('api', [$ability])->plainTextToken];
    }
}
