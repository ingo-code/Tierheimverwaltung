<?php

namespace App\Console\Commands;

use App\Domain\Matching\Adopter;
use Illuminate\Console\Command;

/** Erzeugt ein Token für eine Interessent:in (ADOPTER_API_TOKEN), solange es keine Login-Oberfläche gibt. */
final class CreateAdopterToken extends Command
{
    protected $signature = 'adopter:token {email : E-Mail der Interessent:in}';

    protected $description = 'Erzeugt ein API-Token (Ability adopter) für das Frontend (nur Entwicklung)';

    public function handle(): int
    {
        $adopter = Adopter::where('email', $this->argument('email'))->first();

        if ($adopter === null) {
            $this->error('Kein Konto einer Interessent:in mit dieser E-Mail.');

            return self::FAILURE;
        }

        $this->info('Token für '.$adopter->name.' – in frontend/.env.local als ADOPTER_API_TOKEN eintragen:');
        $this->line($adopter->createToken('frontend', [Adopter::TOKEN_ABILITY])->plainTextToken);

        return self::SUCCESS;
    }
}
