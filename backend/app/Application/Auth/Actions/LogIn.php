<?php

namespace App\Application\Auth\Actions;

use App\Domain\Staff\StaffNotApproved;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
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
     *
     * @throws StaffNotApproved erst nach richtigem Passwort, damit niemand fremde Konten ausforscht
     */
    public function execute(string $accountClass, string $ability, string $email, string $password): array
    {
        /** @var (Model&HasApiTokens)|null $account */
        $account = $accountClass::query()->whereIn('email', [$email, Str::lower($email)])->whereNotNull('password')->first(); // Gäste haben kein Passwort

        if ($account === null || ! Hash::check($password, $account->password)) {
            throw ValidationException::withMessages(['email' => 'Diese Zugangsdaten sind ungültig.']);
        }

        if ($account instanceof User && ! $account->isApproved()) {
            throw StaffNotApproved::pending();
        }

        return ['account' => $account, 'token' => $account->createToken('api', [$ability])->plainTextToken];
    }
}
