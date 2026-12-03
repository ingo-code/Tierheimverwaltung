<?php

namespace Database\Seeders;

use App\Application\Health\Actions\RecordHealthCondition;
use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Domain\Shared\Species;
use Illuminate\Database\Seeder;

/** Demo-Gesundheitsdaten: einige Tiere mit Leiden, die meisten gesund. Mehrfach ausführbar. */
class HealthSeeder extends Seeder
{
    public function run(RecordHealthCondition $record): void
    {
        if (HealthCondition::query()->exists()) {
            return;
        }

        $cats = Animal::where('species', Species::Cat)->orderBy('id')->get();
        $dogs = Animal::where('species', Species::Dog)->orderBy('id')->get();

        if ($cat = $cats->first()) {
            $record->execute($cat, ['label' => 'Chronischer Katzenschnupfen', 'severity' => 'acute', 'diagnosed_at' => now()->subWeeks(3)->toDateString()]);
            $record->execute($cat, ['label' => 'Ohrmilben', 'severity' => 'observation', 'diagnosed_at' => now()->subWeek()->toDateString()]);
        }

        if ($dog = $dogs->first()) {
            $record->execute($dog, ['label' => 'Zahnfehlstellung (Kontrolle)', 'severity' => 'observation', 'diagnosed_at' => now()->subMonth()->toDateString()]);
        }

        if ($dog = $dogs->get(1)) {
            // ausgeheilt → Tier gilt als gesund
            $record->execute($dog, ['label' => 'Gebrochene Pfote', 'severity' => 'acute', 'diagnosed_at' => now()->subMonths(3)->toDateString()])
                ->update(['resolved_at' => now()->subMonth()->toDateString()]);
        }
    }
}
