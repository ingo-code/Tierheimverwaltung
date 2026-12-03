<?php

use App\Domain\Animal\Animal;
use App\Domain\Health\HealthCondition;
use Illuminate\Support\Carbon;

beforeEach(function () {
    Carbon::setTestNow('2026-12-03 10:00:00');
    $this->animal = Animal::factory()->cat()->create();
});

function recordCondition(Animal $animal, array $payload)
{
    return test()->postJson("/api/animals/{$animal->id}/health-conditions", $payload);
}

it('records a health condition and returns 201', function () {
    recordCondition($this->animal, [
        'label' => 'Chronischer Katzenschnupfen',
        'severity' => 'acute',
        'diagnosed_at' => '2026-11-28',
        'note' => 'Inhalation 2× täglich',
    ])
        ->assertCreated()
        ->assertJsonPath('data.label', 'Chronischer Katzenschnupfen')
        ->assertJsonPath('data.severity', 'acute')
        ->assertJsonPath('data.diagnosed_at', '2026-11-28')
        ->assertJsonPath('data.resolved_at', null)
        ->assertJsonPath('data.note', 'Inhalation 2× täglich');

    expect($this->animal->activeConditions)->toHaveCount(1);
});

it('defaults the diagnosis date to today', function () {
    recordCondition($this->animal, ['label' => 'Ohrmilben', 'severity' => 'observation'])
        ->assertCreated()
        ->assertJsonPath('data.diagnosed_at', '2026-12-03');
});

it('validates label, severity and diagnosis date', function () {
    recordCondition($this->animal, [])->assertUnprocessable()->assertJsonValidationErrors(['label', 'severity']);
    recordCondition($this->animal, ['label' => str_repeat('x', 101), 'severity' => 'deadly', 'diagnosed_at' => '2026-12-04'])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['label', 'severity', 'diagnosed_at']);
});

it('resolves a condition', function () {
    $condition = HealthCondition::factory()->state(['animal_id' => $this->animal->id])->create();

    $this->patchJson("/api/animals/{$this->animal->id}/health-conditions/{$condition->id}/resolve")
        ->assertOk()
        ->assertJsonPath('data.resolved_at', '2026-12-03');

    expect($this->animal->activeConditions()->count())->toBe(0);
});

it('rejects resolving a condition twice', function () {
    $condition = HealthCondition::factory()->state(['animal_id' => $this->animal->id, 'resolved_at' => '2026-12-01'])->create();

    $this->patchJson("/api/animals/{$this->animal->id}/health-conditions/{$condition->id}/resolve")
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['condition' => 'Dieser Zustand ist bereits ausgeheilt.']);
});

it('returns 404 when the condition belongs to another animal', function () {
    $foreign = HealthCondition::factory()->create();

    $this->patchJson("/api/animals/{$this->animal->id}/health-conditions/{$foreign->id}/resolve")
        ->assertNotFound();
});

it('exposes only unresolved conditions as active', function () {
    HealthCondition::factory()->state(['animal_id' => $this->animal->id, 'label' => 'Offen'])->create();
    HealthCondition::factory()->state(['animal_id' => $this->animal->id, 'resolved_at' => '2026-11-30'])->create();

    $active = $this->animal->activeConditions;

    expect($active->pluck('label')->all())->toBe(['Offen'])
        ->and($this->animal->healthSummary()->label)->toBe('Offen');
});
