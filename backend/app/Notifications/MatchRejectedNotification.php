<?php

namespace App\Notifications;

use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\RejectionReason;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * F35: Die Person erfährt per E-Mail, dass ihr Like abgelehnt wurde – mit Grund.
 * afterCommit: wird die Transaktion zurückgerollt, geht keine Mail raus.
 */
final class MatchRejectedNotification extends Notification implements ShouldQueue
{
    use Queueable;

    public function __construct(public readonly AnimalMatch $match)
    {
        $this->afterCommit();
    }

    /** @return list<string> */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $animal = $this->match->animal->name;

        $message = match ($this->match->rejection_reason) {
            RejectionReason::AnimalAdopted => (new MailMessage)
                ->subject("{$animal} hat ein neues Zuhause gefunden")
                ->line("{$animal} hat ein neues Zuhause gefunden. Danke für dein Interesse!"),
            default => (new MailMessage)
                ->subject("Leider passt es mit {$animal} gerade nicht")
                ->line("Leider passt es mit {$animal} gerade nicht. Das Tierheim hat sich anders entschieden."),
        };

        return $message
            ->greeting("Hallo {$notifiable->name},")
            ->line('Viele andere Tiere warten noch auf dich.')
            ->action('Weitere Tiere entdecken', config('shelter.frontend_url').'/matching')
            ->salutation('Dein Tierheim-Team');
    }
}
