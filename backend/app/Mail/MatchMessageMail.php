<?php

namespace App\Mail;

use App\Domain\Matching\AnimalMatch;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

/**
 * F30: Nachricht einer Person ans Tierheim. „Antworten“ im Mailprogramm geht direkt an die Person.
 * ShouldQueue: der Request wartet nicht auf den Mailserver.
 */
final class MatchMessageMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly AnimalMatch $match,
        public readonly string $text,
    ) {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            replyTo: [new Address($this->match->adopter->email, $this->match->adopter->name)],
            subject: "Nachricht zu {$this->match->animal->name} von {$this->match->adopter->name}",
        );
    }

    public function content(): Content
    {
        return new Content(markdown: 'mail.match-message', with: [
            'adopter' => $this->match->adopter,
            'animal' => $this->match->animal,
            'text' => $this->text,
        ]);
    }
}
