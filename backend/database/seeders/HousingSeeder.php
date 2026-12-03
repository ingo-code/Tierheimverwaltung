<?php

namespace Database\Seeders;

use App\Domain\Housing\Area;
use App\Domain\Shared\Species;
use Illuminate\Database\Seeder;

/** Feste Stammdaten: Bereiche und Gehege des Tierheims. Mehrfach ausführbar. */
class HousingSeeder extends Seeder
{
    /** @var array<string, array<string, int>> Bereich => [Gehege-Code => Kapazität] */
    private const AREAS = [
        'Hundeauslauf' => ['A1' => 2, 'A2' => 2, 'A3' => 4, 'A4' => 1],
        'Katzenhaus' => ['B1' => 4, 'B2' => 3, 'B3' => 2],
        'Quarantäne' => ['Q1' => 1, 'Q2' => 1, 'Q3' => 1],
    ];

    /** @var array<string, list<string>> Bereich => erlaubte Tierarten */
    private const SPECIES = [
        'Hundeauslauf' => ['dog'],
        'Katzenhaus' => ['cat'],
        'Quarantäne' => ['dog', 'cat'],
    ];

    public function run(): void
    {
        foreach (self::AREAS as $areaName => $enclosures) {
            $area = Area::updateOrCreate(
                ['name' => $areaName],
                ['allowed_species' => array_map(Species::from(...), self::SPECIES[$areaName])],
            );

            foreach ($enclosures as $code => $capacity) {
                $area->enclosures()->updateOrCreate(['code' => $code], ['capacity' => $capacity]);
            }
        }
    }
}
