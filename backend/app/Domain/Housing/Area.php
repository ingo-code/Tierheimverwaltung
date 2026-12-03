<?php

namespace App\Domain\Housing;

use App\Domain\Shared\Species;
use Database\Factories\AreaFactory;
use Illuminate\Database\Eloquent\Casts\AsEnumCollection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Collection;

/**
 * Bereich des Tierheims, z. B. „Hundeauslauf“ oder „Katzenhaus“.
 *
 * @property int $id
 * @property string $name
 * @property Collection<int, Species> $allowed_species
 */
class Area extends Model
{
    /** @use HasFactory<AreaFactory> */
    use HasFactory;

    protected $fillable = ['name', 'allowed_species'];

    protected function casts(): array
    {
        return ['allowed_species' => AsEnumCollection::of(Species::class)];
    }

    public function allows(Species $species): bool
    {
        return $this->allowed_species->contains($species);
    }

    /** z. B. „Hunde“ oder „Hunde und Katzen“ */
    public function allowedSpeciesLabel(): string
    {
        return $this->allowed_species->map(fn (Species $s) => $s->pluralLabel())->join(', ', ' und ');
    }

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
