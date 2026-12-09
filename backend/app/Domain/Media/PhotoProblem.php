<?php

namespace App\Domain\Media;

/** Warum ein Foto das Tier nicht gut erkennen lässt. */
enum PhotoProblem: string
{
    case TooSmall = 'too_small';
    case TooDark = 'too_dark';
    case TooBright = 'too_bright';
    case LowContrast = 'low_contrast';
    case Blurry = 'blurry';

    public function message(): string
    {
        return match ($this) {
            self::TooSmall => 'Das Foto ist zu klein. Die kürzere Seite braucht mindestens '.PhotoQuality::MIN_EDGE_PX.' Pixel.',
            self::TooDark => 'Das Foto ist zu dunkel. Bitte bei mehr Licht fotografieren.',
            self::TooBright => 'Das Foto ist überbelichtet. Bitte mit weniger Licht oder ohne Blitz fotografieren.',
            self::LowContrast => 'Auf dem Foto ist kaum etwas zu unterscheiden. Bitte ein Foto wählen, auf dem das Tier deutlich zu sehen ist.',
            self::Blurry => 'Das Foto ist unscharf. Bitte ein scharfes Foto wählen.',
        };
    }
}
