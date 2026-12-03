<?php

namespace Database\Seeders;

use App\Domain\Housing\Area;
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

    public function run(): void
    {
        foreach (self::AREAS as $areaName => $enclosures) {
            $area = Area::firstOrCreate(['name' => $areaName]);

            foreach ($enclosures as $code => $capacity) {
                $area->enclosures()->updateOrCreate(['code' => $code], ['capacity' => $capacity]);
            }
        }
    }
}
