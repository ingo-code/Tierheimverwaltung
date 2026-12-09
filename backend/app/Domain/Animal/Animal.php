<?php

namespace App\Domain\Animal;

use App\Domain\Health\HealthCondition;
use App\Domain\Health\HealthSummary;
use App\Domain\Housing\Placement;
use App\Domain\Matching\Swipe;
use App\Domain\Media\AnimalPhoto;
use App\Domain\Shared\Species;
use Carbon\CarbonImmutable;
use Database\Factories\AnimalFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property int $id
 * @property Species $species
 * @property string $name
 * @property string $breed
 * @property Sex $sex
 * @property string|null $color
 * @property CarbonImmutable|null $birth_date
 * @property bool $birth_date_estimated
 * @property string|null $weight_kg decimal-Cast, z. B. „4.25“ – als Zahl über weightKg()
 * @property AnimalStatus $status
 * @property-read Placement|null $currentPlacement
 * @property-read AnimalPhoto|null $primaryPhoto
 */
class Animal extends Model
{
    /** @use HasFactory<AnimalFactory> */
    use HasFactory;

    // 04: delete() setzt nur deleted_at; ein globaler Scope blendet gelöschte Tiere überall aus
    use SoftDeletes;

    protected $fillable = [
        'species',
        'name',
        'breed',
        'sex',
        'color',
        'birth_date',
        'birth_date_estimated',
        'weight_kg',
    ];

    protected $attributes = [
        'birth_date_estimated' => false,
        'status' => 'in_shelter',
    ];

    protected function casts(): array
    {
        return [
            'species' => Species::class,
            'sex' => Sex::class,
            'birth_date' => 'immutable_date',
            'birth_date_estimated' => 'boolean',
            'weight_kg' => 'decimal:2',
            'status' => AnimalStatus::class,
        ];
    }

    /**
     * Alles, was eine Tierkarte braucht – EINE Stelle für Slider (S5) und Matching (M2).
     *
     * @param  Builder<Animal>  $query
     */
    public function scopeWithCardData(Builder $query): void
    {
        $query->with(['currentPlacement.enclosure.area', 'activeConditions', 'primaryPhoto']);
    }

    /**
     * F28: nur Tiere im Bestand – Slider, Kandidaten und Zähler zeigen vermittelte Tiere nicht mehr.
     *
     * @param  Builder<Animal>  $query
     */
    public function scopeInShelter(Builder $query): void
    {
        $query->where('status', AnimalStatus::InShelter);
    }

    public function isAdopted(): bool
    {
        return $this->status === AnimalStatus::Adopted;
    }

    /** @return HasMany<Placement, $this> */
    public function placements(): HasMany
    {
        return $this->hasMany(Placement::class)->latest('placed_at')->latest('id');
    }

    /**
     * Aktuelles Gehege. Dass es höchstens eines gibt, garantiert die Datenbank
     * (Partial Unique Index placements_one_open_per_animal).
     *
     * @return HasOne<Placement, $this>
     */
    public function currentPlacement(): HasOne
    {
        return $this->hasOne(Placement::class)->whereNull('removed_at');
    }

    /** @return HasMany<HealthCondition, $this> */
    public function healthConditions(): HasMany
    {
        return $this->hasMany(HealthCondition::class);
    }

    /** @return HasMany<HealthCondition, $this> */
    public function activeConditions(): HasMany
    {
        return $this->healthConditions()->whereNull('resolved_at');
    }

    /** Ampel-Aussage aus den offenen Zuständen (nutzt geladene Relation, falls vorhanden). */
    public function healthSummary(): HealthSummary
    {
        return HealthSummary::fromConditions(
            $this->activeConditions->map(fn (HealthCondition $condition) => $condition->toCondition()),
        );
    }

    /** @return HasMany<Swipe, $this> */
    public function swipes(): HasMany
    {
        return $this->hasMany(Swipe::class);
    }

    /** @return HasMany<AnimalPhoto, $this> */
    public function photos(): HasMany
    {
        return $this->hasMany(AnimalPhoto::class)->orderBy('sort_order');
    }

    /** @return HasOne<AnimalPhoto, $this> */
    public function primaryPhoto(): HasOne
    {
        return $this->hasOne(AnimalPhoto::class)->where('is_primary', true);
    }

    /** Gewicht als Zahl – der decimal-Cast liefert einen String („4.25“), damit exakt gespeichert wird. */
    public function weightKg(): ?float
    {
        return $this->weight_kg === null ? null : (float) $this->weight_kg;
    }

    public function waterNeed(): WaterNeed
    {
        return WaterNeed::fromWeightKg($this->weightKg());
    }

    public function age(?CarbonImmutable $today = null): ?Age
    {
        if ($this->birth_date === null) {
            return null;
        }

        return Age::fromBirthDate(
            $this->birth_date,
            $this->birth_date_estimated,
            $today ?? CarbonImmutable::today(),
        );
    }

    /** Model liegt nicht in App\Models – daher die Factory explizit angeben. */
    protected static function newFactory(): AnimalFactory
    {
        return AnimalFactory::new();
    }
}
