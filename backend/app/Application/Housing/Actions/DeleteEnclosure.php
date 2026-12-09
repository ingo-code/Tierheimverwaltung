<?php

namespace App\Application\Housing\Actions;

use App\Domain\Housing\Enclosure;
use App\Domain\Housing\EnclosureNotDeletable;
use Illuminate\Support\Facades\DB;

/** Use Case: Gehege aus der Verwaltung entfernen – nur wenn kein Tier darin wohnt (B7). */
final class DeleteEnclosure
{
    /** @throws EnclosureNotDeletable */
    public function execute(Enclosure $enclosure): void
    {
        DB::transaction(function () use ($enclosure) {
            // Zeilensperre: niemand setzt gleichzeitig ein Tier hinein
            $locked = Enclosure::query()->lockForUpdate()->findOrFail($enclosure->id);

            if ($locked->isOccupied()) {
                throw EnclosureNotDeletable::occupied($locked);
            }

            $locked->delete(); // Soft Delete – der Verlauf bleibt
        });
    }
}
