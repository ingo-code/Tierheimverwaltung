<?php

use App\Models\User;

beforeEach(function () {
    $this->pending = User::factory()->pending()->create(['name' => 'Jana Sommer', 'email' => 'jana@example.test', 'password' => testPassword()]);
});

it('is for approved staff only', function () {
    $this->getJson('/api/staff/requests')->assertUnauthorized();

    actingAsAdopter();
    $this->getJson('/api/staff/requests')->assertForbidden();
    $this->postJson("/api/staff/requests/{$this->pending->id}/approve")->assertForbidden();
    $this->deleteJson("/api/staff/requests/{$this->pending->id}")->assertForbidden();

    expect($this->pending->fresh()->isApproved())->toBeFalse();
});

it('lists only pending staff', function () {
    actingAsStaff();

    $this->getJson('/api/staff/requests')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.name', 'Jana Sommer');
});

it('approves pending staff, who can then log in', function () {
    actingAsStaff();

    $this->postJson("/api/staff/requests/{$this->pending->id}/approve")->assertNoContent();

    $this->postJson('/api/login', ['email' => 'jana@example.test', 'password' => testPassword()])
        ->assertOk()
        ->assertJsonPath('data.role', 'staff');
});

it('removes a rejected request', function () {
    actingAsStaff();

    $this->deleteJson("/api/staff/requests/{$this->pending->id}")->assertNoContent();

    expect($this->pending->fresh())->toBeNull();
});

it('never deletes approved staff', function () {
    $colleague = User::factory()->create();
    actingAsStaff();

    $this->deleteJson("/api/staff/requests/{$colleague->id}")->assertUnprocessable()->assertJsonValidationErrors(['staff']);

    expect($colleague->fresh())->not->toBeNull();
});
