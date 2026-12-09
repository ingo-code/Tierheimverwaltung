<?php

namespace App\Domain\Animal;

/**
 * Täglicher Trinkwasserbedarf eines Tieres als Spanne, z. B. „0,200–0,240 l / Tag“.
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

        return self::litres($this->minMl()).'–'.self::litres($this->maxMl()).' l / Tag';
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

    private static function litres(int $millilitres): string
    {
        return number_format($millilitres / 1000, 3, ',', '.');
    }
}
