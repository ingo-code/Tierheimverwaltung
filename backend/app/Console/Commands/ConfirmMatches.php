<?php

namespace App\Console\Commands;

use App\Application\Matching\Actions\HandleMatch;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Models\User;
use Illuminate\Console\Command;

/**
 * Entwicklungshilfe: bestätigt neue Likes als Personal, solange es die Oberfläche
 * „Eingegangene Anfragen“ noch nicht gibt (Design fehlt). Nutzt dieselbe Action wie die API.
 */
final class ConfirmMatches extends Command
{
    protected $signature = 'matches:confirm {id?* : Nur diese Match-IDs (ohne Angabe: alle neuen)}';

    protected $description = 'Bestätigt neue Likes als Personal (nur Entwicklung)';

    public function handle(HandleMatch $handleMatch): int
    {
        $staff = User::query()->approved()->orderBy('id')->first();

        if ($staff === null) {
            $this->error('Kein Personal-Konto vorhanden – zuerst php artisan db:seed ausführen.');

            return self::FAILURE;
        }

        $matches = AnimalMatch::query()
            ->where('status', MatchStatus::New)
            ->when($this->argument('id'), fn ($query, array $ids) => $query->whereKey($ids))
            ->orderBy('id')
            ->get();

        foreach ($matches as $match) {
            $handleMatch->execute($match, MatchStatus::Confirmed, $staff);
        }

        $this->info("{$matches->count()} Likes bestätigt (als {$staff->name}).");

        return self::SUCCESS;
    }
}
