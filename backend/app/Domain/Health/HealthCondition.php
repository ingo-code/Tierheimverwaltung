<?php

namespace App\Domain\Health;

use Carbon\CarbonImmutable;
use Database\Factories\HealthConditionFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Ein Gesundheitszustand eines Tieres. resolved_at = null → noch offen.
 * Bewusst ohne Relation zurück zum Tier (keine Kreise zwischen Modulen).
 *
 * @property int $id
 * @property int $animal_id
 * @property string $label
 * @property Severity $severity
 * @property CarbonImmutable $diagnosed_at
 * @property CarbonImmutable|null $resolved_at
 * @property string|null $note
 */
class HealthCondition extends Model
{
    /** @use HasFactory<HealthConditionFactory> */
    use HasFactory;

    protected $fillable = ['animal_id', 'label', 'severity', 'diagnosed_at', 'resolved_at', 'note'];

    protected function casts(): array
    {
        return [
            'severity' => Severity::class,
            'diagnosed_at' => 'immutable_date',
            'resolved_at' => 'immutable_date',
        ];
    }

    public function isResolved(): bool
    {
        return $this->resolved_at !== null;
    }

    /** Übergang in die framework-freie Domain-Sicht. */
    public function toCondition(): Condition
    {
        return new Condition($this->label, $this->severity, $this->diagnosed_at->toDateTimeImmutable());
    }

    protected static function newFactory(): HealthConditionFactory
    {
        return HealthConditionFactory::new();
    }
}
