<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('placements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('animal_id')->constrained()->cascadeOnDelete();
            $table->foreignId('enclosure_id')->constrained()->restrictOnDelete();
            $table->timestampTz('placed_at');
            $table->timestampTz('removed_at')->nullable();
            $table->string('reason', 255)->nullable();
            $table->foreignId('placed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['animal_id', 'placed_at']);
        });

        // Postgres Partial Indexes – kann der Schema-Builder nicht:
        // genau EIN offenes Placement pro Tier (aktuelles Gehege) …
        DB::statement('CREATE UNIQUE INDEX placements_one_open_per_animal ON placements (animal_id) WHERE removed_at IS NULL');
        // … und schnelle Belegungszählung pro Gehege
        DB::statement('CREATE INDEX placements_open_per_enclosure ON placements (enclosure_id) WHERE removed_at IS NULL');
    }

    public function down(): void
    {
        Schema::dropIfExists('placements');
    }
};
