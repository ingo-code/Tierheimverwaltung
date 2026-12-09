<?php

namespace Database\Seeders;

use App\Domain\Housing\Area;
use App\Domain\Shared\Species;
use Illuminate\Database\Seeder;

/** Feste Stammdaten: Bereiche und Gehege des Tierheims. Mehrfach ausführbar. */
class HousingSeeder extends Seeder
{
    /** @var array<string, array<string, int>> Bereich => [Gehege-Code => Größe in m²] */
    private const AREAS = [
        'Hundeauslauf' => ['A1' => 24, 'A2' => 20, 'A3' => 24, 'A4' => 30, 'A5' => 18, 'A6' => 42],
        'Katzenhaus' => ['B1' => 14, 'B2' => 12, 'B3' => 12, 'B4' => 16, 'B5' => 10, 'B6' => 14],
        'Quarantäne' => ['Q1' => 9, 'Q2' => 9, 'Q3' => 12],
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

            foreach ($enclosures as $code => $size) {
                $area->enclosures()->updateOrCreate(['code' => $code], ['size_m2' => $size]);
            }
        }
    }
}
