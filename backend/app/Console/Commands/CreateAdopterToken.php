<?php

namespace App\Console\Commands;

use App\Domain\Matching\Adopter;
use Illuminate\Console\Command;

/** Erzeugt ein Token für eine Interessent:in, um die API direkt zu testen (z. B. mit curl). */
final class CreateAdopterToken extends Command
{
    protected $signature = 'adopter:token {email : E-Mail der Interessent:in}';

    protected $description = 'Erzeugt ein API-Token (Ability adopter) für direkte API-Aufrufe (nur Entwicklung)';

    public function handle(): int
    {
        $adopter = Adopter::where('email', $this->argument('email'))->first();

        if ($adopter === null) {
            $this->error('Kein Konto einer Interessent:in mit dieser E-Mail.');

            return self::FAILURE;
        }

        $this->info('Token für '.$adopter->name.':');
        $this->line($adopter->createToken('cli', [Adopter::TOKEN_ABILITY])->plainTextToken);

        return self::SUCCESS;
    }
}
