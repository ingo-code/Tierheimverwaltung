<?php

use App\Application\Matching\Actions\HandleMatch;
use App\Domain\Animal\Animal;
use App\Domain\Matching\Adopter;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Matching\MatchStatus;
use App\Domain\Matching\RejectionReason;
use App\Notifications\MatchRejectedNotification;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Symfony\Component\Mime\Email;

beforeEach(function () {
    $this->staff = actingAsStaff();
    $this->animal = Animal::factory()->create(['name' => 'Luna']);
});

/** Mails, die über den „array“-Mailer (phpunit.xml) wirklich verschickt wurden. */
function sentMails(): array
{
    return app('mailer')->getSymfonyTransport()->messages()
        ->map(fn ($message) => $message->getOriginalMessage())
        ->all();
}

it('notifies the adopter when staff declines a match', function () {
    Notification::fake();
    $match = AnimalMatch::factory()->for($this->animal)->create();

    $this->patchJson("/api/matches/{$match->id}", ['status' => 'rejected'])->assertOk();

    Notification::assertSentTo($match->adopter, MatchRejectedNotification::class,
        fn (MatchRejectedNotification $n) => $n->match->is($match) && $n->match->rejection_reason === RejectionReason::Declined);
    Notification::assertCount(1);
});

it('does not notify when staff confirms a match', function () {
    Notification::fake();
    $match = AnimalMatch::factory()->for($this->animal)->create();

    $this->patchJson("/api/matches/{$match->id}", ['status' => 'confirmed'])->assertOk();

    Notification::assertNothingSent();
});

it('notifies every other open adopter when the animal is adopted', function () {
    Notification::fake();
    $winner = AnimalMatch::factory()->confirmed()->for($this->animal)->create();
    $others = collect([
        AnimalMatch::factory()->for($this->animal)->create(),
        AnimalMatch::factory()->confirmed()->for($this->animal)->create(),
    ]);

    $this->postJson("/api/animals/{$this->animal->id}/adopt", ['match_id' => $winner->id])->assertOk();

    foreach ($others as $other) {
        Notification::assertSentTo($other->adopter, MatchRejectedNotification::class,
            fn (MatchRejectedNotification $n) => $n->match->rejection_reason === RejectionReason::AnimalAdopted);
    }
    Notification::assertNotSentTo($winner->adopter, MatchRejectedNotification::class);
    Notification::assertCount(2);
});

it('words the mail by rejection reason and links to the species selection', function () {
    config(['shelter.frontend_url' => 'https://tierheim.test']);
    $adopter = Adopter::factory()->create(['name' => 'Mia']);
    $match = AnimalMatch::factory()->for($adopter)->for($this->animal)->create(['status' => MatchStatus::Rejected]);

    $match->rejection_reason = RejectionReason::Declined;
    $declined = (new MatchRejectedNotification($match))->toMail($adopter);
    expect($declined->subject)->toBe('Leider passt es mit Luna gerade nicht')
        ->and($declined->greeting)->toBe('Hallo Mia,')
        ->and($declined->actionUrl)->toBe('https://tierheim.test/matching');

    $match->rejection_reason = RejectionReason::AnimalAdopted;
    $adopted = (new MatchRejectedNotification($match))->toMail($adopter);
    expect($adopted->subject)->toBe('Luna hat ein neues Zuhause gefunden')
        ->and($adopted->actionUrl)->toBe('https://tierheim.test/matching');
});

it('sends the mail only after the transaction is committed', function () {
    // Echte Kette ohne Fake: Sync-Queue + array-Mailer
    $match = AnimalMatch::factory()->for($this->animal)->create();

    DB::transaction(function () use ($match) {
        app(HandleMatch::class)->execute($match, MatchStatus::Rejected, $this->staff);

        expect(sentMails())->toBeEmpty(); // noch in der Transaktion → nichts verschickt
    });

    $mails = sentMails();
    expect($mails)->toHaveCount(1)
        ->and($mails[0])->toBeInstanceOf(Email::class)
        ->and($mails[0]->getSubject())->toBe('Leider passt es mit Luna gerade nicht')
        ->and($mails[0]->getTo()[0]->getAddress())->toBe($match->adopter->email);
});

it('sends no mail when the transaction is rolled back', function () {
    $match = AnimalMatch::factory()->for($this->animal)->create();

    try {
        DB::transaction(function () use ($match) {
            app(HandleMatch::class)->execute($match, MatchStatus::Rejected, $this->staff);

            throw new RuntimeException('später schlägt etwas fehl');
        });
    } catch (RuntimeException) {
    }

    expect(sentMails())->toBeEmpty()
        ->and($match->fresh()->status)->toBe(MatchStatus::New);
});
