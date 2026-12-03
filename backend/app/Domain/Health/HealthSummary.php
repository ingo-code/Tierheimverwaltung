<?php

namespace App\Domain\Health;

/**
 * Fasst die offenen Gesundheitszustände eines Tieres zu EINER Ampel-Aussage zusammen (F6):
 * schwerstes Leiden, bei Gleichstand das neueste; more_count = Anzahl weiterer Leiden.
 */
final readonly class HealthSummary
{
    private const HEALTHY_LABEL = 'Gesund';

    private const PUBLIC_AILMENT_LABEL = 'Besondere Pflege nötig';

    private function __construct(
        public string $label,
        public int $moreCount,
        private bool $healthy,
    ) {}

    /** @param  iterable<Condition>  $conditions  nur offene (nicht ausgeheilte) Zustände */
    public static function fromConditions(iterable $conditions): self
    {
        $ailments = array_values(array_filter(
            is_array($conditions) ? $conditions : iterator_to_array($conditions, false),
            fn (Condition $condition) => $condition->severity->isAilment(),
        ));

        if ($ailments === []) {
            return new self(self::HEALTHY_LABEL, 0, healthy: true);
        }

        usort($ailments, fn (Condition $a, Condition $b) => [$b->severity->rank(), $b->diagnosedAt] <=> [$a->severity->rank(), $a->diagnosedAt]);

        return new self($ailments[0]->label, count($ailments) - 1, healthy: false);
    }

    public function isHealthy(): bool
    {
        return $this->healthy;
    }

    /** Interne Sicht (Personal): mit Diagnose. */
    public function toArray(): array
    {
        return [
            'status' => $this->status(),
            'label' => $this->label,
            'more_count' => $this->moreCount,
        ];
    }

    /** Öffentliche Sicht (Interessent:innen, F19): ohne Diagnose. */
    public function forPublic(): array
    {
        return [
            'status' => $this->status(),
            'label' => $this->healthy ? self::HEALTHY_LABEL : self::PUBLIC_AILMENT_LABEL,
        ];
    }

    private function status(): string
    {
        return $this->healthy ? 'healthy' : 'ailment';
    }
}
