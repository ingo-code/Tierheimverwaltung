<?php

namespace App\Domain\Animal;

use Carbon\CarbonImmutable;
use Database\Factories\AnimalFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property Species $species
 * @property string $name
 * @property string $breed
 * @property Sex $sex
 * @property string|null $color
 * @property CarbonImmutable|null $birth_date
 * @property bool $birth_date_estimated
 */
class Animal extends Model
{
    /** @use HasFactory<AnimalFactory> */
    use HasFactory;

    protected $fillable = [
        'species',
        'name',
        'breed',
        'sex',
        'color',
        'birth_date',
        'birth_date_estimated',
    ];

    protected $attributes = [
        'birth_date_estimated' => false,
    ];

    protected function casts(): array
    {
        return [
            'species' => Species::class,
            'sex' => Sex::class,
            'birth_date' => 'immutable_date',
            'birth_date_estimated' => 'boolean',
        ];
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
