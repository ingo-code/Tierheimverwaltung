<?php

namespace App\Domain\Matching;

use App\Domain\Animal\Animal;
use App\Models\User;
use Database\Factories\AnimalMatchFactory;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Support\Carbon;

/**
 * Like einer Person, über den das Personal entscheidet (TS-M3).
 * Heißt AnimalMatch, weil „match“ in PHP ein reserviertes Wort ist.
 * Status-Wechsel nur über transitionTo() – die Regeln stehen in MatchStatus.
 *
 * @property int $id
 * @property int $swipe_id
 * @property int $adopter_id
 * @property int $animal_id
 * @property MatchStatus $status
 * @property RejectionReason|null $rejection_reason
 * @property int|null $handled_by
 * @property Carbon|null $handled_at
 * @property Carbon|null $seen_by_adopter_at
 * @property Carbon $created_at
 * @property-read Adopter $adopter
 * @property-read Animal $animal
 */
class AnimalMatch extends Model
{
    /** @use HasFactory<AnimalMatchFactory> */
    use HasFactory;

    protected $table = 'matches';

    protected $fillable = ['swipe_id', 'adopter_id', 'animal_id', 'status'];

    protected $attributes = ['status' => 'new'];

    protected function casts(): array
    {
        return [
            'status' => MatchStatus::class,
            'rejection_reason' => RejectionReason::class,
            'handled_at' => 'datetime',
            'seen_by_adopter_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<Adopter, $this> */
    public function adopter(): BelongsTo
    {
        return $this->belongsTo(Adopter::class);
    }

    /** @return BelongsTo<Animal, $this> */
    public function animal(): BelongsTo
    {
        return $this->belongsTo(Animal::class);
    }

    /**
     * 04: Matches zu gelöschten Tieren sind ausgeblendet – in Listen und beim Route Model Binding.
     * (Der SoftDeletes-Scope von Animal greift nur bei Abfragen, die vom Tier ausgehen.)
     *
     * @param  Builder<AnimalMatch>  $query
     */
    public function scopeOfExistingAnimal(Builder $query): void
    {
        $query->whereHas('animal');
    }

    /**
     * {match} in Routen findet nur Matches zu nicht gelöschten Tieren, sonst 404.
     *
     * @param  Builder<AnimalMatch>|Relation<AnimalMatch, *, *>  $query
     * @return Builder<AnimalMatch>|Relation<AnimalMatch, *, *>
     */
    public function resolveRouteBindingQuery($query, $value, $field = null)
    {
        return parent::resolveRouteBindingQuery($query, $value, $field)->ofExistingAnimal();
    }

    /**
     * Wechselt den Status und merkt sich, wer es war.
     *
     * @throws MatchTransitionNotAllowed
     */
    public function transitionTo(MatchStatus $target, User $handledBy, ?RejectionReason $reason = null): void
    {
        if (! $this->status->canTransitionTo($target)) {
            throw new MatchTransitionNotAllowed($this->status, $target);
        }

        $this->forceFill([
            'status' => $target,
            'rejection_reason' => $target === MatchStatus::Rejected ? $reason : null,
            'handled_by' => $handledBy->id,
            'handled_at' => now(),
        ])->save();
    }

    /** Match-Screen geschlossen (F27) – mehrfaches Aufrufen ändert nichts mehr. */
    public function markSeenByAdopter(): void
    {
        $this->seen_by_adopter_at ??= now();
        $this->save();
    }

    protected static function newFactory(): AnimalMatchFactory
    {
        return AnimalMatchFactory::new();
    }
}
