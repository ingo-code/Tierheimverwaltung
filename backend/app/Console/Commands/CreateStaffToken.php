<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

/** Erzeugt ein Personal-Token für den Next-Server (API_TOKEN), solange es keine Login-Oberfläche gibt. */
final class CreateStaffToken extends Command
{
    protected $signature = 'staff:token {email : E-Mail der Mitarbeiterin / des Mitarbeiters}';

    protected $description = 'Erzeugt ein API-Token (Ability staff) für das Frontend';

    public function handle(): int
    {
        $user = User::where('email', $this->argument('email'))->first();

        if ($user === null) {
            $this->error('Kein Personal-Konto mit dieser E-Mail.');

            return self::FAILURE;
        }

        $this->info('Token für '.$user->name.' – in frontend/.env.local als API_TOKEN eintragen:');
        $this->line($user->createToken('frontend', [User::TOKEN_ABILITY])->plainTextToken);

        return self::SUCCESS;
    }
}
