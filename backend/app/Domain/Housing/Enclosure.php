<?php

namespace App\Domain\Housing;

use Database\Factories\EnclosureFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * Gehege, z. B. „A3“ (24 m²) – beherbergt genau ein Tier.
 *
 * @property int $id
 * @property int $area_id
 * @property string $code
 * @property int $size_m2
 * @property-read Area $area
 */
class Enclosure extends Model
{
    /** @use HasFactory<EnclosureFactory> */
    use HasFactory;

    use SoftDeletes;

    protected $fillable = ['area_id', 'code', 'size_m2'];

    protected function casts(): array
    {
        return ['size_m2' => 'integer'];
    }

    /** @return BelongsTo<Area, $this> */
    public function area(): BelongsTo
    {
        return $this->belongsTo(Area::class);
    }

    /** @return HasMany<Placement, $this> */
    public function placements(): HasMany
    {
        return $this->hasMany(Placement::class);
    }

    /** Sitzt gerade ein Tier in diesem Gehege? */
    public function isOccupied(): bool
    {
        return $this->placements()->open()->exists();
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
