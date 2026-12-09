<?php

namespace App\Domain\Housing;

use Carbon\CarbonImmutable;
use Database\Factories\SupplyReadingFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Messwert eines Vorrats zu einem Zeitpunkt. Auffüllen = Messwert mit 100 %.
 *
 * @property int $id
 * @property int $enclosure_id
 * @property SupplyKind $kind
 * @property int $level
 * @property CarbonImmutable $measured_at
 */
class SupplyReading extends Model
{
    /** @use HasFactory<SupplyReadingFactory> */
    use HasFactory;

    protected $fillable = ['enclosure_id', 'kind', 'level', 'measured_at'];

    protected function casts(): array
    {
        return [
            'kind' => SupplyKind::class,
            'level' => 'integer',
            'measured_at' => 'immutable_datetime',
        ];
    }

    /** @return BelongsTo<Enclosure, $this> */
    public function enclosure(): BelongsTo
    {
        return $this->belongsTo(Enclosure::class);
    }

    protected static function newFactory(): SupplyReadingFactory
    {
        return SupplyReadingFactory::new();
    }
}
