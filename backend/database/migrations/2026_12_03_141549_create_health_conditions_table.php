<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('health_conditions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->string('label', 100);
            $table->string('severity', 20);
            $table->date('diagnosed_at');
            $table->date('resolved_at')->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
        });

        // Partial Index: offene Zustände pro Tier schnell finden (Karte, HealthSummary)
        DB::statement('CREATE INDEX health_conditions_open_per_animal ON health_conditions (animal_id) WHERE resolved_at IS NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('health_conditions');
    }
};
