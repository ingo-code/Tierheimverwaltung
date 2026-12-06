<?php

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use App\Domain\Health\Severity;
use App\Domain\Housing\Enclosure;
use App\Domain\Housing\Placement;
use App\Domain\Matching\AnimalMatch;
use App\Domain\Media\AnimalPhoto;

it('lists own confirmed unseen matches with enclosure and public health', function () {
    $balu = Animal::factory()->dog()->create(['name' => 'Balu', 'breed' => 'Golden-Retriever-Mischling']);
    $photo = AnimalPhoto::factory()->state(['animal_id' => $balu->id, 'is_primary' => true])->create();
    Placement::factory()->for(Enclosure::factory()->create(['code' => 'A3']))->state(['animal_id' => $balu->id])->create();
    HealthCondition::factory()->state(['animal_id' => $balu->id, 'label' => 'Hüftdysplasie', 'severity' => Severity::Acute])->create();
    $match = AnimalMatch::factory()->confirmed()->for($this->adopter)->for($balu)->create();

    $response = $this->getJson('/api/matching/matches/unseen')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.id', $match->id)
        ->assertJsonPath('data.0.headline_name', 'Balu')
        ->assertJsonPath('data.0.animal', [
            'name' => 'Balu',
            'breed' => 'Golden-Retriever-Mischling',
            'photo_url' => $photo->url(),
            'enclosure_label' => 'Gehege A3',
            'health' => ['status' => 'ailment', 'label' => 'Besondere Pflege nötig'],
        ]);

    expect($response->json('data.0.adopter_photo_url'))->toContain('signature=')
        ->and($response->getContent())->not->toContain('Hüftdysplasie');
});

it('hides matches of other adopters, unconfirmed and already seen ones', function () {
    AnimalMatch::factory()->confirmed()->create(); // fremde Person
    AnimalMatch::factory()->for($this->adopter)->create(); // noch new
    AnimalMatch::factory()->confirmed()->for($this->adopter)->create(['seen_by_adopter_at' => now()]);

    $this->getJson('/api/matching/matches/unseen')->assertOk()->assertJsonCount(0, 'data');
});

it('marks an own match as seen', function () {
    $match = AnimalMatch::factory()->confirmed()->for($this->adopter)->create();

    $this->postJson("/api/matching/matches/{$match->id}/seen")->assertNoContent();

    expect($match->fresh()->seen_by_adopter_at)->not->toBeNull();
    $this->getJson('/api/matching/matches/unseen')->assertOk()->assertJsonCount(0, 'data');
});

it('forbids marking a foreign match as seen with 403', function () {
    $foreign = AnimalMatch::factory()->confirmed()->create();

    $this->postJson("/api/matching/matches/{$foreign->id}/seen")->assertForbidden();

    expect($foreign->fresh()->seen_by_adopter_at)->toBeNull();
});
