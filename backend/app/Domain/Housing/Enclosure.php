<?php

namespace App\Domain\Housing;

use Database\Factories\EnclosureFactory;
use DateTimeInterface;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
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

    /** Gehegegröße in m² (BX-5) – gleiche Grenzen wie der Check in der Datenbank. */
    public const MIN_SIZE = 1;

    public const MAX_SIZE = 99;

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

    /**
     * Aufenthalt des Tieres, das gerade hier wohnt (höchstens einer, BX-1).
     *
     * @return HasOne<Placement, $this>
     */
    public function currentPlacement(): HasOne
    {
        return $this->hasOne(Placement::class)->whereNull('removed_at');
    }

    /** @return HasMany<SupplyReading, $this> */
    public function supplyReadings(): HasMany
    {
        return $this->hasMany(SupplyReading::class);
    }

    /**
     * Aktueller Füllstand: letzter Messwert minus Verbrauch in der belegten Zeit seither.
     * Ohne Messwert gilt das Gehege seit seiner Anlage als voll.
     * Nutzt die Relationen als Collections → mit Eager Loading keine Zusatz-Abfragen (BX-3).
     */
    public function supplyLevel(SupplyKind $kind, ?DateTimeInterface $now = null): SupplyLevel
    {
        $reading = $this->supplyReadings
            ->filter(fn (SupplyReading $r) => $r->kind === $kind)
            ->sortByDesc('measured_at')
            ->first();

        return SupplyLevel::afterConsumption(
            startPercent: $reading->level ?? 100,
            since: $reading->measured_at ?? $this->created_at,
            now: $now ?? now(),
            ratePerHour: $kind->ratePerHour(),
            occupiedPeriods: $this->placements->map(
                fn (Placement $p) => new OccupancyPeriod($p->placed_at, $p->removed_at),
            ),
        );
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
