<?php

namespace Database\Seeders;

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\SupplyKind;
use Illuminate\Database\Seeder;

/** Start-Messwerte für Wasser und Futter – gestreut zwischen rot und voll, damit die Demo etwas zeigt. */
class SupplySeeder extends Seeder
{
    /** @var list<array{int, int}> [Wasser %, Futter %], reihum vergeben */
    private const LEVELS = [[85, 68], [22, 74], [92, 18], [64, 55], [78, 82], [100, 100], [95, 90], [48, 35]];

    public function run(): void
    {
        Enclosure::query()->whereDoesntHave('supplyReadings')->orderBy('code')->get()
            ->each(function (Enclosure $enclosure, int $index) {
                [$water, $food] = self::LEVELS[$index % count(self::LEVELS)];

                $enclosure->supplyReadings()->createMany([
                    ['kind' => SupplyKind::Water, 'level' => $water, 'measured_at' => now()],
                    ['kind' => SupplyKind::Food, 'level' => $food, 'measured_at' => now()],
                ]);
            });
    }
}
