<?php

namespace App\Application\Matching\Actions;

use App\Domain\Animal\Animal;
use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalNotAvailable;
use App\Domain\Matching\Decision;
use App\Domain\Matching\Swipe;
use App\Domain\Matching\SwipeAlreadyRecorded;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;

/** Use Case: Entscheidung speichern; ein Like erzeugt automatisch einen Match „new“. */
final class RecordSwipe
{
    public function execute(Adopter $adopter, int $animalId, Decision $decision): Swipe
    {
        try {
            return DB::transaction(function () use ($adopter, $animalId, $decision) {
                // Sperre auf das Tier: kein Like rutscht zwischen Vermittlung und Ablehnung der offenen Matches (F33)
                if (Animal::query()->lockForUpdate()->findOrFail($animalId)->isAdopted()) {
                    throw new AnimalNotAvailable;
                }

                $swipe = Swipe::create(['adopter_id' => $adopter->id, 'animal_id' => $animalId, 'decision' => $decision]);

                $match = $decision->createsMatch()
                    ? $swipe->match()->create(['adopter_id' => $adopter->id, 'animal_id' => $animalId])
                    : null;

                return $swipe->setRelation('match', $match);
            });
        } catch (UniqueConstraintViolationException) {
            // Die Datenbank ist die letzte Instanz – auch bei zwei gleichzeitigen Klicks
            throw new SwipeAlreadyRecorded;
        }
    }
}
