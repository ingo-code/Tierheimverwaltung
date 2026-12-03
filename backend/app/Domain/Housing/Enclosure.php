<?php

namespace App\Domain\Housing;

use Database\Factories\EnclosureFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Gehege, z. B. „A3“ mit Platz für 4 Tiere.
 *
 * @property int $id
 * @property int $area_id
 * @property string $code
 * @property int $capacity
 * @property-read Area $area
 */
class Enclosure extends Model
{
    /** @use HasFactory<EnclosureFactory> */
    use HasFactory;

    protected $fillable = ['area_id', 'code', 'capacity'];

    protected function casts(): array
    {
        return ['capacity' => 'integer'];
    }

    /** @return BelongsTo<Area, $this> */
    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    public function label(): EnclosureLabel
    {
        return new EnclosureLabel($this->code, $this->area->name);
    }

    protected static function newFactory(): EnclosureFactory
    {
        return EnclosureFactory::new();
    }
}
