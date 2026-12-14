<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

/** Erzeugt ein Personal-Token, um die API direkt zu testen (z. B. mit curl). Das Frontend nutzt die Anmeldung. */
final class CreateStaffToken extends Command
{
    protected $signature = 'staff:token {email : E-Mail der Mitarbeiterin / des Mitarbeiters}';

    protected $description = 'Erzeugt ein API-Token (Ability staff) für direkte API-Aufrufe';

    public function handle(): int
    {
        $user = User::query()->approved()->where('email', $this->argument('email'))->first();

        if ($user === null) {
            $this->error('Kein freigegebenes Personal-Konto mit dieser E-Mail.');

            return self::FAILURE;
        }

        $this->info('Token für '.$user->name.':');
        $this->line($user->createToken('cli', [User::TOKEN_ABILITY])->plainTextToken);

        return self::SUCCESS;
    }
}
