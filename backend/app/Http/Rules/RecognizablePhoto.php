<?php

namespace App\Http\Rules;

use App\Domain\Media\PhotoQuality;
use App\Infrastructure\Media\GdPhotoAnalyzer;
use App\Infrastructure\Media\UnreadablePhoto;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Http\UploadedFile;

/**
 * Validierungsregel: Ist das Tier auf dem Foto gut zu erkennen?
 * Verbindet Messung (Infrastructure) und Regel (Domain) – eine Meldung pro Problem.
 */
final class RecognizablePhoto implements ValidationRule
{
    public function __construct(private readonly GdPhotoAnalyzer $analyzer = new GdPhotoAnalyzer) {}

    /** Gemeinsame Regeln für jedes Tierfoto (Anlegen + Foto hinzufügen). @return list<mixed> */
    public static function rules(): array
    {
        return ['bail', 'image', 'mimes:jpeg,png,webp', 'max:10240', new self]; // max. 10 MB
    }

    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! $value instanceof UploadedFile) {
            $fail('Bitte ein Foto auswählen.');

            return;
        }

        try {
            $metrics = $this->analyzer->analyze($value->getRealPath());
        } catch (UnreadablePhoto) {
            $fail('Das Foto konnte nicht gelesen werden.');

            return;
        }

        foreach (PhotoQuality::check($metrics) as $problem) {
            $fail($problem->message());
        }
    }
}
