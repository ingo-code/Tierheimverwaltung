<?php

namespace App\Application\Auth\Actions;

use App\Application\Matching\Actions\RegisterAdopter;
use App\Domain\Matching\Adopter;
use App\Models\User;

/**
 * Use Case: Konto mit Passwort anlegen. „Ist Personal“ ist nur eine Selbstauskunft:
 * Das Konto bekommt kein Token und keine Rechte, bis Personal es freigibt (ApproveStaff).
 */
final class RegisterAccount
{
    public function __construct(private readonly RegisterAdopter $registerAdopter) {}

    /**
     * @param  ?Adopter  $visitor  wer sich registriert, falls schon bekannt
     * @return array{role: string, token: ?string}
     */
    public function execute(string $name, string $email, string $password, bool $isStaff, ?Adopter $visitor = null): array
    {
        if ($isStaff) {
            User::create(['name' => $name, 'email' => $email, 'password' => $password, 'approved_at' => null]);

            return ['role' => User::TOKEN_ABILITY, 'token' => null];
        }

        return ['role' => Adopter::TOKEN_ABILITY, 'token' => $this->registerAdopter($name, $email, $password, $visitor)];
    }

    /** Gäste behalten ihren Eintrag und damit ihre Likes und Matches. */
    private function registerAdopter(string $name, string $email, string $password, ?Adopter $visitor): string
    {
        if ($visitor === null || $visitor->hasAccount()) {
            return $this->registerAdopter->execute($name, $email, $password)['token'];
        }

        $visitor->update(['name' => $name, 'email' => $email, 'password' => $password]);
        $visitor->tokens()->delete();

        return $visitor->createToken('api', [Adopter::TOKEN_ABILITY])->plainTextToken;
    }
}
