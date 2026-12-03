<?php

namespace App\Domain\Matching;

use Database\Factories\SwipeFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

/**
 * Endgültige Entscheidung einer Person zu einem Tier (F22: kein Rückgängig).
 * Bewusst ohne Relation zum Tier (keine Kreise zwischen Modulen).
 *
 * @property int $id
 * @property int $adopter_id
 * @property int $animal_id
 * @property Decision $decision
 * @property-read AnimalMatch|null $match
 */
class Swipe extends Model
{
    /** @use HasFactory<SwipeFactory> */
    use HasFactory;

    public const UPDATED_AT = null;

    protected $fillable = ['adopter_id', 'animal_id', 'decision'];

    protected function casts(): array
    {
        return ['decision' => Decision::class];
    }

    /** @return HasOne<AnimalMatch, $this> */
    public function match(): HasOne
    {
        return $this->hasOne(AnimalMatch::class);
    }

    protected static function newFactory(): SwipeFactory
    {
        return SwipeFactory::new();
    }
}
