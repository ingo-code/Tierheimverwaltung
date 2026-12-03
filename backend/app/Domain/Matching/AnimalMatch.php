<?php

namespace App\Domain\Matching;

use Illuminate\Database\Eloquent\Model;

/**
 * Like einer Person, über den das Personal entscheidet (TS-M3).
 * Heißt AnimalMatch, weil „match“ in PHP ein reserviertes Wort ist.
 *
 * @property int $id
 * @property int $swipe_id
 * @property int $adopter_id
 * @property int $animal_id
 * @property MatchStatus $status
 */
class AnimalMatch extends Model
{
    protected $table = 'matches';

    protected $fillable = ['swipe_id', 'adopter_id', 'animal_id', 'status'];

    protected $attributes = ['status' => 'new'];

    protected function casts(): array
    {
        return [
            'status' => MatchStatus::class,
            'handled_at' => 'datetime',
            'seen_by_adopter_at' => 'datetime',
        ];
    }
}
