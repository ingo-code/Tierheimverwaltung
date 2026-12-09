<?php

namespace App\Domain\Housing;

use App\Domain\Animal\Animal;
use Carbon\CarbonImmutable;
use Database\Factories\PlacementFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Aufenthalt eines Tieres in einem Gehege (Historie).
 * removed_at = null → aktuelles Gehege.
 *
 * Bewusst ohne Relation zurück zum Tier: Das Tier-Modul kennt Placements,
 * nicht umgekehrt (keine Kreise zwischen Modulen).
 *
 * @property int $id
 * @property int $animal_id
 * @property int $enclosure_id
 * @property CarbonImmutable $placed_at
 * @property CarbonImmutable|null $removed_at
 * @property string|null $reason
 * @property-read Enclosure $enclosure
 */
class Placement extends Model
{
    /** @use HasFactory<PlacementFactory> */
    use HasFactory;

    protected $fillable = ['animal_id', 'enclosure_id', 'placed_at', 'removed_at', 'reason', 'placed_by'];

    protected function casts(): array
    {
        return [
            'placed_at' => 'immutable_datetime',
            'removed_at' => 'immutable_datetime',
        ];
    }

    /** @return BelongsTo<Animal, $this> */
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    /** @return BelongsTo<Enclosure, $this> */
    public function enclosure(): BelongsTo
    {
        // auch gelöschte Gehege – der Verlauf eines Tieres bleibt lesbar
        return $this->belongsTo(Enclosure::class)->withTrashed();
    }

    /** @param  Builder<Placement>  $query */
    public function scopeOpen(Builder $query): void
    {
        $query->whereNull('removed_at');
    }

    protected static function newFactory(): PlacementFactory
    {
        return PlacementFactory::new();
    }
}
