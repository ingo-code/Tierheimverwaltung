<?php

namespace App\Application\Auth\Actions;

use App\Domain\Matching\Adopter;
use App\Models\User;
use Illuminate\Validation\ValidationException;

/** Use Case: ein Login für alle – erst Personal, dann Interessent:innen. */
final class LogInAnyAccount
{
    public function __construct(private readonly LogIn $logIn) {}

    /** @return array{role: string, token: string} */
    public function execute(string $email, string $password): array
    {
        try {
            return $this->logInAs(User::class, User::TOKEN_ABILITY, $email, $password);
        } catch (ValidationException) {
            return $this->logInAs(Adopter::class, Adopter::TOKEN_ABILITY, $email, $password);
        }
    }

    /**
     * @param  class-string<User|Adopter>  $accountClass
     * @return array{role: string, token: string}
     */
    private function logInAs(string $accountClass, string $role, string $email, string $password): array
    {
        return ['role' => $role, 'token' => $this->logIn->execute($accountClass, $role, $email, $password)['token']];
    }
}
