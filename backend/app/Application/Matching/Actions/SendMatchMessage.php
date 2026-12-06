<?php

namespace App\Application\Matching\Actions;

use App\Domain\Matching\AnimalMatch;
use App\Mail\MatchMessageMail;
use Illuminate\Support\Facades\Mail;

/** Use Case F30: Person schreibt dem Tierheim zu ihrem bestätigten Match – per E-Mail, kein Chat. */
final class SendMatchMessage
{
    public function execute(AnimalMatch $match, string $text): void
    {
        Mail::to(config('shelter.mail'))->send(new MatchMessageMail($match->loadMissing(['adopter', 'animal']), $text));
    }
}
