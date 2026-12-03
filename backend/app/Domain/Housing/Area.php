<?php

namespace App\Domain\Housing;

use Database\Factories\AreaFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Bereich des Tierheims, z. B. „Hundeauslauf“ oder „Katzenhaus“.
 *
 * @property int $id
 * @property string $name
 */
class Area extends Model
{
    /** @use HasFactory<AreaFactory> */
    use HasFactory;

    protected $fillable = ['name'];

    /** @return HasMany<Enclosure, $this> */
    public function enclosures(): HasMany
    {
        return $this->hasMany(Enclosure::class)
            ->orderBy('code')
            ->chaperone(); // setzt $enclosure->area ohne extra Abfrage (wichtig fürs Label)
    }

    protected static function newFactory(): AreaFactory
    {
        return AreaFactory::new();
    }
}
