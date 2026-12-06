<?php

use App\Domain\Animal\Animal;
use App\Domain\Matching\AnimalMatch;
use App\Mail\MatchMessageMail;
use Illuminate\Support\Facades\Mail;

beforeEach(function () {
    Mail::fake();
    config(['shelter.mail' => 'team@tierheim.test']);
    $this->adopter->update(['name' => 'Mia Berger', 'email' => 'mia@example.org']);
    $this->match = AnimalMatch::factory()->confirmed()
        ->for($this->adopter)
        ->for(Animal::factory()->create(['name' => 'Balu']))
        ->create();
});

it('queues a mail to the shelter with the adopter as reply-to', function () {
    $this->postJson("/api/matching/matches/{$this->match->id}/message", ['text' => '  Kann ich Balu am Samstag besuchen?  '])
        ->assertAccepted();

    Mail::assertQueued(MatchMessageMail::class, function (MatchMessageMail $mail) {
        return $mail->hasTo('team@tierheim.test')
            && $mail->hasReplyTo('mia@example.org', 'Mia Berger')
            && $mail->hasSubject('Nachricht zu Balu von Mia Berger')
            && $mail->text === 'Kann ich Balu am Samstag besuchen?';
    });

    $mail = new MatchMessageMail($this->match, 'Kann ich Balu am Samstag besuchen?');
    $mail->assertSeeInHtml('Kann ich Balu am Samstag besuchen?')
        ->assertSeeInHtml('mia@example.org')
        ->assertSeeInText('Neue Nachricht zu Balu');
});

it('validates the text', function () {
    foreach ([[], ['text' => ''], ['text' => str_repeat('a', 2001)]] as $payload) {
        $this->postJson("/api/matching/matches/{$this->match->id}/message", $payload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['text']);
    }

    $this->postJson("/api/matching/matches/{$this->match->id}/message", ['text' => str_repeat('a', 2000)])->assertAccepted();
});

it('forbids messages on foreign or unconfirmed matches with 403', function () {
    $foreign = AnimalMatch::factory()->confirmed()->create();
    $unconfirmed = AnimalMatch::factory()->for($this->adopter)->create();

    foreach ([$foreign, $unconfirmed] as $match) {
        $this->postJson("/api/matching/matches/{$match->id}/message", ['text' => 'Hallo'])->assertForbidden();
    }

    Mail::assertNothingQueued();
});
