<?php

namespace App\Domain\Animal;

/**
 * Täglicher Trinkwasserbedarf eines Tieres als Spanne, z. B. „1,5–1,8 l / Tag“ oder „0,20–0,24 l / Tag“.
 * Faustregel: 50–60 ml pro kg Körpergewicht und Tag. Reine Domain-Regel: kennt weder Datenbank noch HTTP.
 */
final readonly class WaterNeed
{
    private const MIN_ML_PER_KG = 50;

    private const MAX_ML_PER_KG = 60;

    private function __construct(private ?float $weightKg) {}

    public static function fromWeightKg(?float $weightKg): self
    {
        return new self($weightKg);
    }

    public function minMl(): ?int
    {
        return $this->millilitres(self::MIN_ML_PER_KG);
    }

    public function maxMl(): ?int
    {
        return $this->millilitres(self::MAX_ML_PER_KG);
    }

    public function label(): string
    {
        if ($this->weightKg === null) {
            return 'unbekannt';
        }

        $min = $this->minMl();
        $max = $this->maxMl();

        // So wenige Nachkommastellen wie möglich – aber nie zweimal derselbe Wert („0,2–0,2“)
        foreach ([1, 2] as $decimals) {
            if (self::rounded($min, $decimals) !== self::rounded($max, $decimals)) {
                return self::litres($min, $decimals).'–'.self::litres($max, $decimals).' l / Tag';
            }
        }

        return self::litres($min, 3).'–'.self::litres($max, 3).' l / Tag';
    }

    /** Ganzzahlig über Gramm gerechnet – so rundet x,5 ml zuverlässig auf, ohne Gleitkomma-Fehler. */
    private function millilitres(int $perKg): ?int
    {
        if ($this->weightKg === null) {
            return null;
        }

        $grams = (int) round($this->weightKg * 1000);

        return intdiv($grams * $perKg + 500, 1000);
    }

    /** Millilitre auf die Nachkommastellen in Litern gerundet (kaufmännisch, ganzzahlig gerechnet). */
    private static function rounded(int $millilitres, int $decimals): int
    {
        $step = 10 ** (3 - $decimals); // 1 Stelle = 100 ml, 2 Stellen = 10 ml, 3 Stellen = 1 ml

        return intdiv($millilitres + intdiv($step, 2), $step);
    }

    private static function litres(int $millilitres, int $decimals): string
    {
        return number_format(self::rounded($millilitres, $decimals) / 10 ** $decimals, $decimals, ',', '.');
    }
}
